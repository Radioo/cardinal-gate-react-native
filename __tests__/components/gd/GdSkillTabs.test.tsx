import React from "react";
import {render, screen} from "@testing-library/react-native";
import GdSkillTabs from "@/components/gd/GdSkillTabs";
import {GdSkillDataResponse} from "@/types/gd-skill-data-response";

jest.mock("react-native-tab-view", () => {
    const {createElement, Fragment} = require("react");
    return {
        SceneMap: (scenes: Record<string, React.ComponentType>) => ({route}: {route: {key: string}}) => createElement(scenes[route.key]),
        TabBar: () => null,
        TabBarItem: () => null,
        TabView: ({navigationState, renderScene}: {
            navigationState: {routes: {key: string}[]};
            renderScene: (props: {route: {key: string}}) => React.ReactNode;
        }) => createElement(
            Fragment,
            null,
            navigationState.routes.map((route) => createElement(Fragment, {key: route.key}, renderScene({route}))),
        ),
    };
});

describe("GdSkillTabs", () => {
    it.each<[string, GdSkillDataResponse["skill_data"]]>([
        ["both modes are missing", {}],
        ["one mode is missing", {gf: {skill: 0, all_music_skill: 0, new: [], exist: []}}],
        ["the song lists are missing", {dm: {skill: 0, all_music_skill: 0}, gf: {skill: 0, all_music_skill: 0}}],
    ])("shows the empty state in every tab when %s", async (_case, skillData) => {
        await render(<GdSkillTabs data={{skill_data: skillData}}/>);
        expect(screen.getAllByText("No data")).toHaveLength(4);
    });
});
