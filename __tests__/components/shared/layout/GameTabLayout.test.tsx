import React from "react";
import {render, screen} from "@testing-library/react-native";
import GameTabLayout from "@/components/shared/layout/GameTabLayout";
import type {GameTab} from "@/components/shared/layout/game-tabs";

jest.mock("@/components/shared/GradientBackground", () => ({__esModule: true, default: () => null}));

jest.mock("expo-router/native-tabs", () => {
    const {createElement} = require("react");
    const {Text, View} = require("react-native");
    const Trigger = Object.assign(
        ({name, children}: {name: string; children: React.ReactNode}) =>
            createElement(View, {testID: `tab-${name}`}, children),
        {
            Label: ({children}: {children: React.ReactNode}) => createElement(Text, null, children),
            Icon: ({sf, md}: {sf: unknown; md: unknown}) =>
                createElement(Text, null, `icon:${JSON.stringify(sf)}|${JSON.stringify(md)}`),
        },
    );
    return {
        NativeTabs: Object.assign(
            ({tintColor, children}: {tintColor: string; children: React.ReactNode}) =>
                createElement(View, {testID: "native-tabs", accessibilityHint: tintColor}, children),
            {Trigger},
        ),
    };
});

describe("GameTabLayout (iOS and Android)", () => {
    it("shows Profile and Plays with SF and Material symbols by default", async () => {
        await render(<GameTabLayout />);

        expect(screen.getByTestId("tab-profile")).toBeTruthy();
        expect(screen.getByTestId("tab-plays")).toBeTruthy();
        expect(screen.getByText("Profile")).toBeTruthy();
        expect(screen.getByText("Plays")).toBeTruthy();
        expect(screen.getByText('icon:{"default":"person","selected":"person.fill"}|"person"')).toBeTruthy();
        expect(screen.getByText('icon:"list.bullet"|"format_list_bulleted"')).toBeTruthy();
    });

    it("tints the tab bar with the primary colour", async () => {
        await render(<GameTabLayout />);
        expect(screen.getByTestId("native-tabs").props.accessibilityHint).toMatch(/^#|^rgb|^hsl/);
    });

    it("renders only the tabs it is given", async () => {
        const tabs: GameTab[] = [
            {name: "skill", title: "Skill", icon: () => null, sf: "chart.bar", md: "leaderboard"},
        ];
        await render(<GameTabLayout tabs={tabs} />);

        expect(screen.getByTestId("tab-skill")).toBeTruthy();
        expect(screen.getByText('icon:"chart.bar"|"leaderboard"')).toBeTruthy();
        expect(screen.queryByTestId("tab-profile")).toBeNull();
    });
});
