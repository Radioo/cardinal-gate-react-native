import React from "react";
import {render, screen} from "@testing-library/react-native";

import Layout from "@/app/main/_layout";
import {clearProfiles, makeProfile, setProfiles} from "../../helpers/profiles";

type ScreenOptions = {
    title?: string;
};

const capturedScreens: Record<string, ScreenOptions> = {};

jest.mock("expo-router", () => {
    const {createElement} = require("react");
    const Stack = ({children}: {children: React.ReactNode}) => createElement("View", null, children);
    Stack.Screen = ({name, options}: {name: string; options: ScreenOptions}) => {
        capturedScreens[name] = options;
        return createElement("View", {testID: `screen-${name}`});
    };
    const Redirect = ({href}: {href: string}) => createElement("View", {testID: `redirect-${href}`});
    return {Stack, Redirect};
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
    it("registers all stack screens with titles", async () => {
        await render(<Layout />);
        expect(screen.toJSON()).toBeTruthy();
        expect(capturedScreens.home).toMatchObject({title: "Home"});
        expect(capturedScreens.iidx).toMatchObject({title: "beatmania IIDX"});
        expect(capturedScreens.sdvx).toMatchObject({title: "SOUND VOLTEX"});
        expect(capturedScreens.gd).toMatchObject({title: "GITADORA"});
        expect(capturedScreens.settings).toMatchObject({title: "Settings"});
        expect(capturedScreens.debug).toMatchObject({title: "Debug"});
        expect(capturedScreens.logout).toMatchObject({title: "Logout"});
    });

    it("redirects to the root route when no profile is active", async () => {
        clearProfiles();
        await render(<Layout />);
        expect(screen.getByTestId("redirect-/")).toBeTruthy();
        expect(capturedScreens.home).toBeUndefined();
    });
});
