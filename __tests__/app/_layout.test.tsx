import React from "react";
import {act, fireEvent, render, screen} from "@testing-library/react-native";
import {Keyboard, Platform, Text} from "react-native";

import * as SplashScreen from "expo-splash-screen";
import useIidxWidgetSync from "@/hooks/useIidxWidgetSync";
import {buildColorPalette} from "@/lib/color-utils";
import Layout, {ErrorBoundary} from "@/app/_layout";

jest.mock("@/hooks/useIidxWidgetSync", () => ({__esModule: true, default: jest.fn()}));

jest.mock("react-native-gesture-handler", () => {
    const {createElement} = require("react");
    return {GestureHandlerRootView: ({children}: {children: React.ReactNode}) => createElement("View", null, children)};
});

jest.mock("expo-router", () => {
    const {createElement} = require("react");
    return {
        Stack: (props: Record<string, unknown>) => createElement("View", {...props, testID: "stack"}),
        ErrorBoundaryProps: {},
        ThemeProvider: ({children}: {children: React.ReactNode}) => createElement("View", null, children),
        DarkTheme: {colors: {}, fonts: {}},
        DefaultTheme: {colors: {}, fonts: {}},
    };
});

jest.mock("expo-status-bar", () => {
    const {createElement} = require("react");
    return {StatusBar: () => createElement("View")};
});

jest.mock("@dev-plugins/react-query", () => ({useReactQueryDevTools: jest.fn()}));

jest.mock("@/services/query-client", () => {
    const {QueryClient} = require("@tanstack/react-query");
    return {queryClient: new QueryClient({defaultOptions: {queries: {gcTime: 0}}})};
});

jest.mock("react-native-safe-area-context", () => {
    const {createElement} = require("react");
    return {SafeAreaProvider: ({children}: {children: React.ReactNode}) => createElement("View", null, children)};
});

jest.mock("nativewind", () => ({
    vars: () => ({}),
}));

jest.mock("@rn-primitives/portal", () => {
    const {createElement} = require("react");
    return {PortalHost: () => createElement("View")};
});

let mockColorScheme = "dark";
jest.mock("@/hooks/useColorScheme", () => ({useColorScheme: () => mockColorScheme}));
jest.mock("expo-splash-screen", () => ({preventAutoHideAsync: jest.fn(() => Promise.resolve(true)), hide: jest.fn()}));
jest.mock("@/components/intro/AppIntro", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: (props: Record<string, unknown>) => createElement("View", {...props, testID: "intro"})};
});
jest.mock("@/components/shared/feedback/Toaster", () => ({__esModule: true, default: () => null}));

const mockInitProfiles = jest.fn();
jest.mock("@/components/shared/feedback/ErrorScreen", () => ({__esModule: true, default: () => null}));
jest.mock("@/services/profiles", () => ({initProfiles: () => mockInitProfiles()}));
jest.mock("@/components/shared/feedback/FullScreenLoader", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: () => createElement("View", {testID: "loader"})};
});

describe("Layout", () => {
    beforeEach(() => {
        mockInitProfiles.mockReset();
    });

    it("waits for saved profiles before rendering any route", async () => {
        mockInitProfiles.mockReturnValue(new Promise(() => {}));
        await render(<Layout />);
        expect(screen.getByTestId("loader")).toBeTruthy();
        expect(screen.queryByTestId("stack")).toBeNull();
    });

    it("renders the routes once profiles are loaded", async () => {
        let finishInit: () => void = () => {};
        mockInitProfiles.mockReturnValue(new Promise<void>((resolve) => { finishInit = resolve; }));
        await render(<Layout />);
        await act(async () => finishInit());
        expect(screen.getByTestId("stack")).toBeTruthy();
        expect(screen.getByTestId("intro").props.status).toBe("ready");
    });

    it("refreshes the widget only after the intro has finished", async () => {
        mockInitProfiles.mockResolvedValue(undefined);
        await render(<Layout />);
        expect(useIidxWidgetSync).toHaveBeenLastCalledWith(false);
        await act(async () => screen.getByTestId("intro").props.onFinished());
        expect(useIidxWidgetSync).toHaveBeenLastCalledWith(true);
    });

    it.each(["ios", "android"] as const)("moves the app above the keyboard on %s", async (platform) => {
        const platformBefore = Platform.OS;
        Platform.OS = platform;
        const listen = jest.spyOn(Keyboard, "addListener");
        mockInitProfiles.mockResolvedValue(undefined);
        await render(<Layout />);
        const area = screen.getByTestId("keyboard-area");
        await fireEvent(area, "layout", {persist: jest.fn(), nativeEvent: {layout: {x: 0, y: 0, width: 400, height: 800}}});
        const showEvent = platform === "ios" ? "keyboardWillShow" : "keyboardDidShow";
        const onShow = listen.mock.calls.find(([event]) => event === showEvent)?.[1] as (event: object) => void;
        await act(async () => onShow({duration: 0, endCoordinates: {screenX: 0, screenY: 500, width: 400, height: 300}}));
        expect(screen.getByTestId("keyboard-area")).toHaveStyle({paddingBottom: 300});
        listen.mockRestore();
        Platform.OS = platformBefore;
    });

    it.each([["light", "dark"], ["dark", "light"]])("gives the status bar readable text in the %s theme", async (scheme, statusBarStyle) => {
        mockColorScheme = scheme;
        mockInitProfiles.mockResolvedValue(undefined);
        await render(<Layout />);
        expect(screen.getByTestId("stack").props.screenOptions).toMatchObject({statusBarStyle});
        mockColorScheme = "dark";
    });

    it("gives every screen a solid background so the previous one never shows through", async () => {
        mockInitProfiles.mockResolvedValue(undefined);
        await render(<Layout />);
        const {screenLayout} = screen.getByTestId("stack").props;
        await render(screenLayout({children: <Text>Page</Text>}));
        expect(screen.getByTestId("opaque-screen")).toHaveStyle({backgroundColor: buildColorPalette("#000000").dark.background});
        expect(screen.getByText("Page")).toBeTruthy();
    });

    it("hides the splash screen when the app fails to render", async () => {
        await render(<ErrorBoundary error={new Error("Broken")} retry={jest.fn()} />);
        expect(SplashScreen.hide).toHaveBeenCalled();
    });
});
