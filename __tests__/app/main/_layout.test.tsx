import React from "react";
import {render, screen} from "@testing-library/react-native";

import Layout from "@/app/main/_layout";
import PagesLayout from "@/app/main/(pages)/_layout";
import {clearProfiles, makeProfile, setProfiles} from "../../helpers/profiles";

type ScreenOptions = {
    title?: string;
};

let mockPathname = "/main/home";
const capturedScreens: Record<string, ScreenOptions> = {};

jest.mock("expo-router", () => {
    const {createElement} = require("react");
    const Stack = ({children}: {children: React.ReactNode}) => createElement("View", null, children);
    Stack.Screen = ({name, options}: {name: string; options: ScreenOptions}) => {
        capturedScreens[name] = options;
        return createElement("View", {testID: `screen-${name}`});
    };
    const Redirect = ({href}: {href: string}) => createElement("View", {testID: `redirect-${href}`});
    return {Stack, Redirect, usePathname: () => mockPathname};
});

jest.mock("@/components/shared/DrawerMenu", () => {
    const {createElement} = require("react");
    return {
        __esModule: true,
        default: ({children}: {children: React.ReactNode}) => createElement("View", null, children),
        HamburgerButton: () => createElement("View", {testID: "hamburger"}),
    };
});

beforeEach(() => {
    Object.keys(capturedScreens).forEach(k => delete capturedScreens[k]);
    setProfiles([makeProfile("dev", 1)]);
});

describe("Main Layout", () => {
    it.each([
        ["/main/home", "Home"],
        ["/main/iidx/profile", "beatmania IIDX"],
        ["/main/iidx/plays", "beatmania IIDX"],
        ["/main/sdvx/profile", "SOUND VOLTEX"],
        ["/main/gd/skill", "GITADORA"],
        ["/main/settings", "Settings"],
        ["/main/logout", "Logout"],
    ])("shows one shared header for every page, titled for %s", async (pathname, title) => {
        mockPathname = pathname;
        await render(<Layout />);
        expect(Object.keys(capturedScreens)).toEqual(["(pages)"]);
        expect(capturedScreens["(pages)"]).toEqual({title});
    });

    it("registers every page", async () => {
        await render(<PagesLayout />);
        expect(Object.keys(capturedScreens)).toEqual(["home", "iidx", "sdvx", "gd", "settings", "logout"]);
    });

    it("redirects to the root route when no profile is active", async () => {
        clearProfiles();
        await render(<Layout />);
        expect(screen.getByTestId("redirect-/")).toBeTruthy();
        expect(capturedScreens).toEqual({});
    });
});
