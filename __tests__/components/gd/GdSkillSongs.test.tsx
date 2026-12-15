import React from "react";
import {render, screen, within} from "@testing-library/react-native";
import GdSkillSongs from "@/components/gd/GdSkillSongs";
import {GdGameModeData} from "@/types/gd-skill-data-response";

let mockContentWidth = 400;

jest.mock("@/hooks/useDesktopLayout", () => ({
    __esModule: true,
    default: () => ({isDesktop: false, contentWidth: mockContentWidth}),
}));

jest.mock("react-native-tab-view", () => {
    const {createElement, Fragment} = require("react");
    return {
        SceneMap: (scenes: Record<string, React.ComponentType>) => ({route}: {route: {key: string}}) => createElement(scenes[route.key]),
        TabBar: () => null,
        TabBarItem: () => null,
        TabView: ({navigationState, renderScene}: {
            navigationState: {routes: {key: string; title: string}[]};
            renderScene: (props: {route: {key: string}}) => React.ReactNode;
        }) => createElement(
            Fragment,
            null,
            navigationState.routes.map((route) => createElement("View", {key: route.key, testID: `skill-tab-${route.title}`}, renderScene({route}))),
        ),
    };
});

jest.mock("@/components/gd/GdSkillList", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: ({items}: {items: string[]}) => createElement("Text", null, items.join() || "No data")};
});

const SONGS = {skill: 0, all_music_skill: 0, exist: ["hot song"], new: ["other song"]} as unknown as GdGameModeData;

describe("GdSkillSongs", () => {
    it.each([
        ["tabs", 400, "skill-tab"],
        ["columns", 784, "skill-column"],
    ])("lists HOT and OTHER songs in %s at %ipx", async (_layout, width, testID) => {
        mockContentWidth = width;
        await render(<GdSkillSongs songs={SONGS}/>);
        expect(within(screen.getByTestId(`${testID}-HOT`)).getByText("hot song")).toBeTruthy();
        expect(within(screen.getByTestId(`${testID}-OTHER`)).getByText("other song")).toBeTruthy();
    });

    it.each([
        ["the instrument is missing", undefined],
        ["the song lists are missing", {skill: 0, all_music_skill: 0}],
    ])("shows both lists as empty when %s", async (_case, songs) => {
        mockContentWidth = 400;
        await render(<GdSkillSongs songs={songs}/>);
        expect(screen.getAllByText("No data")).toHaveLength(2);
    });
});
