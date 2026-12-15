import React from "react";
import {act, render, screen} from "@testing-library/react-native";

import * as SplashScreen from "expo-splash-screen";
import useIidxWidgetSync from "@/hooks/useIidxWidgetSync";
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

jest.mock("@/hooks/useColorScheme", () => ({useColorScheme: () => "dark"}));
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

    it("hides the splash screen when the app fails to render", async () => {
        await render(<ErrorBoundary error={new Error("Broken")} retry={jest.fn()} />);
        expect(SplashScreen.hide).toHaveBeenCalled();
    });
});
