import React from "react";
import {act, render, screen, fireEvent, within} from "@testing-library/react-native";
import {Platform} from "react-native";

import DrawerMenu, {HamburgerButton} from "@/components/shared/DrawerMenu";
import {useProfileStore} from "@/store/profiles";
import {makeProfile, setProfiles} from "../../helpers/profiles";

const mockReplace = jest.fn();
const mockUserData = jest.fn();
const mockCloseDrawer = jest.fn();
const mockRemoveProfile = jest.fn();
const mockDisplayMessage = jest.fn();
let mockIsDesktop = false;
let mockPathname = "/main/home";
let mockDrawerStateChanged: (state: number, willShow: boolean) => void;

jest.mock("expo-router", () => ({
    router: {replace: (...args: unknown[]) => mockReplace(...args)},
    usePathname: () => mockPathname,
}));

jest.mock("@/services/profiles", () => ({
    ...jest.requireActual("@/services/profiles"),
    removeProfile: (...args: unknown[]) => mockRemoveProfile(...args),
}));

jest.mock("@/lib/notifications", () => ({
    displayMessage: (...args: unknown[]) => mockDisplayMessage(...args),
}));

jest.mock("react-native-gesture-handler/ReanimatedDrawerLayout", () => {
    const {createElement, forwardRef, useImperativeHandle} = require("react");
    const Comp = forwardRef(({children, renderNavigationView, onDrawerStateChanged}: {
        children: React.ReactNode;
        renderNavigationView: () => React.ReactNode;
        onDrawerStateChanged: (state: number, willShow: boolean) => void;
    }, ref: unknown) => {
        useImperativeHandle(ref, () => ({openDrawer: jest.fn(), closeDrawer: () => mockCloseDrawer()}));
        mockDrawerStateChanged = onDrawerStateChanged;
        return createElement("View", null, createElement("View", {testID: "drawer-nav"}, renderNavigationView()), children);
    });
    return {
        __esModule: true,
        default: Comp,
        DrawerLockMode: {UNLOCKED: 0, LOCKED_CLOSED: 1, LOCKED_OPEN: 2},
        DrawerPosition: {LEFT: 0, RIGHT: 1},
        DrawerType: {FRONT: 0, BACK: 1, SLIDE: 2},
    };
});

jest.mock("react-native-safe-area-context", () => {
    const {createElement} = require("react");
    return {SafeAreaView: ({children}: {children: React.ReactNode}) => createElement("View", null, children)};
});

jest.mock("@/hooks/useTheme", () => ({
    __esModule: true,
    default: () => ({background: "#000", text: "#fff", primary: "#f00", scheme: "dark"}),
}));

jest.mock("@/hooks/queries/useUserData", () => ({
    __esModule: true,
    default: () => mockUserData(),
}));

jest.mock("lucide-react-native", () => ({
    House: "House",
    Settings: "Settings", LogOut: "LogOut", Menu: "Menu", ArrowLeftRight: "ArrowLeftRight",
}));

jest.mock("@/components/shared/modal/ConfirmModal", () => {
    const {createElement} = require("react");
    return {
        __esModule: true,
        default: ({visible, message, onConfirm, onCancel}: {visible: boolean; message: string; onConfirm: () => void; onCancel: () => void}) =>
            visible
                ? createElement("View", {testID: "logout-confirm"},
                    createElement("Text", null, message),
                    createElement("Text", {onPress: onConfirm}, "Confirm logout"),
                    createElement("Text", {onPress: onCancel}, "Cancel logout"))
                : null,
    };
});

beforeEach(() => {
    mockReplace.mockClear();
    mockCloseDrawer.mockClear();
    mockRemoveProfile.mockReset().mockResolvedValue(undefined);
    mockDisplayMessage.mockClear();
    mockUserData.mockReset();
    mockPathname = "/main/home";
    mockIsDesktop = false;
    setProfiles([makeProfile("ganymede", 1, "typed@example.com")]);
});

jest.mock("@/hooks/useDesktopLayout", () => ({
    __esModule: true,
    default: () => ({isDesktop: mockIsDesktop, contentWidth: 800}),
}));

async function wait(ms: number) {
    await act(async () => {
        await new Promise(resolve => setTimeout(resolve, ms));
    });
}

describe("DrawerMenu", () => {
    it("shows the menu once, in a permanent sidebar, on desktop", async () => {
        mockIsDesktop = true;
        mockUserData.mockReturnValue({data: undefined});
        await render(<DrawerMenu><HamburgerButton/></DrawerMenu>);
        expect(within(screen.getByTestId("desktop-sidebar")).getByText("Home")).toBeTruthy();
        expect(screen.getAllByText("Home")).toHaveLength(1);
        expect(JSON.stringify(screen.toJSON())).not.toContain('"Menu"');
    });

    it("keeps the menu in the drawer with a menu button on small screens", async () => {
        mockUserData.mockReturnValue({data: undefined});
        await render(<DrawerMenu><HamburgerButton/></DrawerMenu>);
        expect(screen.queryByTestId("desktop-sidebar")).toBeNull();
        expect(within(screen.getByTestId("drawer-nav")).getByText("Home")).toBeTruthy();
        expect(JSON.stringify(screen.toJSON())).toContain('"Menu"');
    });

    it("shows all items when profiles are present", async () => {
        mockUserData.mockReturnValue({data: {profiles: {iidx: 1, sdvx: 2, gd: 3}}});
        await render(<DrawerMenu><></></DrawerMenu>);
        expect(screen.getByText("Home")).toBeTruthy();
        expect(screen.getByText("beatmania IIDX")).toBeTruthy();
        expect(screen.getByText("SOUND VOLTEX")).toBeTruthy();
        expect(screen.getByText("GITADORA")).toBeTruthy();
        expect(screen.getByText("Settings")).toBeTruthy();
        expect(screen.getByText("Logout")).toBeTruthy();
    });

    it("hides game items when profiles are absent", async () => {
        mockUserData.mockReturnValue({data: {profiles: {iidx: null, sdvx: null, gd: null}}});
        await render(<DrawerMenu><></></DrawerMenu>);
        expect(screen.queryByText("beatmania IIDX")).toBeNull();
        expect(screen.queryByText("SOUND VOLTEX")).toBeNull();
        expect(screen.queryByText("GITADORA")).toBeNull();
    });

    it("opens the page at once and closes the drawer when it has arrived", async () => {
        mockUserData.mockReturnValue({data: {profiles: {iidx: 1, sdvx: 2, gd: 3}}});
        const {rerender} = await render(<DrawerMenu><></></DrawerMenu>);
        await fireEvent.press(screen.getByText("beatmania IIDX"));
        expect(mockReplace).toHaveBeenCalledWith("/main/iidx/profile");
        expect(mockCloseDrawer).not.toHaveBeenCalled();
        mockPathname = "/main/iidx/profile";
        await rerender(<DrawerMenu><></></DrawerMenu>);
        await wait(100);
        expect(mockCloseDrawer).toHaveBeenCalledTimes(1);
        await wait(500);
        expect(mockCloseDrawer).toHaveBeenCalledTimes(1);
    });

    it("just closes the drawer when the page is already open", async () => {
        mockUserData.mockReturnValue({data: undefined});
        await render(<DrawerMenu><></></DrawerMenu>);
        await fireEvent.press(screen.getByText("Home"));
        expect(mockCloseDrawer).toHaveBeenCalledTimes(1);
        expect(mockReplace).not.toHaveBeenCalled();
    });

    it("closes the drawer even if the page never arrives", async () => {
        mockUserData.mockReturnValue({data: undefined});
        await render(<DrawerMenu><></></DrawerMenu>);
        await fireEvent.press(screen.getByText("Settings"));
        await wait(600);
        expect(mockCloseDrawer).toHaveBeenCalledTimes(1);
    });

    it("opens the page right away from the permanent sidebar", async () => {
        mockIsDesktop = true;
        mockUserData.mockReturnValue({data: undefined});
        await render(<DrawerMenu><></></DrawerMenu>);
        await fireEvent.press(screen.getByText("Settings"));
        expect(mockReplace).toHaveBeenCalledWith("/main/settings");
    });

    it("blocks clicks on the page behind the open drawer on web", async () => {
        const platform = jest.replaceProperty(Platform, "OS", "web");
        mockUserData.mockReturnValue({data: undefined});
        await render(<DrawerMenu><></></DrawerMenu>);
        expect(screen.queryByTestId("drawer-click-blocker")).toBeNull();
        await act(async () => mockDrawerStateChanged(2, true));
        expect(screen.getByTestId("drawer-click-blocker")).toBeTruthy();
        await act(async () => mockDrawerStateChanged(2, false));
        expect(screen.queryByTestId("drawer-click-blocker")).toBeNull();
        platform.restore();
    });

    it("shows the active account and its environment", async () => {
        mockUserData.mockReturnValue({data: undefined});
        await render(<DrawerMenu><></></DrawerMenu>);
        expect(screen.getByText("typed@example.com")).toBeTruthy();
        expect(screen.getByText("Ganymede")).toBeTruthy();
    });

    it("updates the saved username from the server", async () => {
        mockUserData.mockReturnValue({data: {username: "alice", profiles: {iidx: null, sdvx: null, gd: null}}});
        await render(<DrawerMenu><></></DrawerMenu>);
        expect(useProfileStore.getState().profiles[0].username).toBe("alice");
        expect(screen.getByText("alice")).toBeTruthy();
    });

    it("opens the account switcher", async () => {
        mockUserData.mockReturnValue({data: undefined});
        await render(<DrawerMenu><></></DrawerMenu>);
        await fireEvent.press(screen.getByText("Switch account"));
        expect(mockReplace).toHaveBeenCalledWith("/profiles");
    });

    it("asks before logging out", async () => {
        mockUserData.mockReturnValue({data: undefined});
        await render(<DrawerMenu><></></DrawerMenu>);
        await fireEvent.press(screen.getByText("Logout"));
        expect(mockReplace).not.toHaveBeenCalled();
        expect(screen.getByTestId("logout-confirm")).toBeTruthy();
        expect(screen.getByText(/typed@example.com will be removed/)).toBeTruthy();
    });

    it("logs out once confirmed", async () => {
        mockUserData.mockReturnValue({data: undefined});
        await render(<DrawerMenu><></></DrawerMenu>);
        await fireEvent.press(screen.getByText("Logout"));
        await fireEvent.press(screen.getByText("Confirm logout"));
        expect(mockRemoveProfile).toHaveBeenCalledWith("ganymede_1");
        expect(mockReplace).not.toHaveBeenCalled();
        expect(screen.queryByTestId("logout-confirm")).toBeNull();
    });

    it("says why when logging out fails", async () => {
        mockRemoveProfile.mockRejectedValueOnce(new Error("secure store offline"));
        mockUserData.mockReturnValue({data: undefined});
        await render(<DrawerMenu><></></DrawerMenu>);
        await fireEvent.press(screen.getByText("Logout"));
        await fireEvent.press(screen.getByText("Confirm logout"));
        expect(mockDisplayMessage.mock.calls[0][1]).toBe("secure store offline");
    });

    it("stays logged in when cancelled", async () => {
        mockUserData.mockReturnValue({data: undefined});
        await render(<DrawerMenu><></></DrawerMenu>);
        await fireEvent.press(screen.getByText("Logout"));
        await fireEvent.press(screen.getByText("Cancel logout"));
        expect(mockReplace).not.toHaveBeenCalled();
        expect(screen.queryByTestId("logout-confirm")).toBeNull();
    });
});
