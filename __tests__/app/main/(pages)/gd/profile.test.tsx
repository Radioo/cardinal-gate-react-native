import React from "react";
import {screen} from "@testing-library/react-native";
import Profile from "@/app/main/(pages)/gd/profile";
import {fetchApi} from "@/services/api";
import {createTestClient, renderWithClient} from "../../../../helpers/renderWithClient";

jest.mock("@/services/api", () => ({fetchApi: jest.fn()}));

jest.mock("@/components/gd/GdTotalSkill", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: (props: Record<string, unknown>) => createElement("View", {testID: "total-skill", ...props})};
});

const SKILL = {
    skill_data: {
        dm: {skill: 630613, all_music_skill: 882858, new: [], exist: []},
        gf: {skill: 618000, all_music_skill: 865200, new: [], exist: []},
    },
};

function mockApi(responses: Record<string, unknown>) {
    jest.mocked(fetchApi).mockImplementation(async (endpoint: string) => {
        const response = responses[endpoint];
        if (response === undefined) throw new Error(`Failed to load ${endpoint}`);
        return response as never;
    });
}

describe("GD Profile", () => {
    beforeEach(() => {
        jest.mocked(fetchApi).mockReset();
    });

    it("displays the player with the skill totals of the first listed version", async () => {
        mockApi({
            "/api2/gd/profile": {name: "GUITAR_HERO", games: [{name: "DELTA", version: 11}, {name: "WAVE", version: 10}]},
            "/api2/gd/skill/11": SKILL,
        });
        await renderWithClient(createTestClient(), <Profile />);
        expect(await screen.findByText("GUITAR_HERO")).toBeTruthy();
        expect(await screen.findByText("DELTA")).toBeTruthy();
        expect(screen.getAllByTestId("total-skill").map((total) => total.props.skill)).toEqual([630613, 618000]);
    });

    it("keeps the player visible when the skill totals fail to load", async () => {
        mockApi({"/api2/gd/profile": {name: "GUITAR_HERO", games: [{name: "DELTA", version: 11}]}});
        await renderWithClient(createTestClient(), <Profile />);
        expect(await screen.findByText("Failed to load /api2/gd/skill/11")).toBeTruthy();
        expect(screen.getByText("GUITAR_HERO")).toBeTruthy();
    });

    it("displays only the player when no version has been played", async () => {
        mockApi({"/api2/gd/profile": {name: "GUITAR_HERO", games: []}});
        await renderWithClient(createTestClient(), <Profile />);
        expect(await screen.findByText("GUITAR_HERO")).toBeTruthy();
        expect(screen.queryByTestId("total-skill")).toBeNull();
        expect(fetchApi).toHaveBeenCalledTimes(1);
    });
});
