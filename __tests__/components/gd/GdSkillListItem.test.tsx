import React from "react";
import {render, screen} from "@testing-library/react-native";
import GdSkillListItem from "@/components/gd/GdSkillListItem";
import {GdDifficultyType} from "@/enums/gd-difficulty-type";
import {GdDifficulty} from "@/enums/gd-difficulty";

const mockItem = {
    music_id: 1,
    title: "Test Song",
    difficulty: {type: GdDifficultyType.DRUM, difficulty: GdDifficulty.EXTREME, level: 500},
    skill: 15000,
    percentage: 9500,
};

describe("GdSkillListItem", () => {
    it("renders the song title and formatted skill/percentage", async () => {
        await render(<GdSkillListItem item={mockItem} index={0}/>);
        expect(screen.getByText("Test Song")).toBeTruthy();
        expect(screen.getByText("150.00")).toBeTruthy();
        expect(screen.getByText("95.00%")).toBeTruthy();
    });

    it("renders the rank from the index", async () => {
        await render(<GdSkillListItem item={mockItem} index={2}/>);
        expect(screen.getByText("3")).toBeTruthy();
    });

    it("names the part for guitar and bass but not for drum", async () => {
        const {rerender} = await render(<GdSkillListItem item={mockItem} index={0}/>);
        expect(screen.queryByText("DRUM")).toBeNull();
        await rerender(<GdSkillListItem item={{...mockItem, difficulty: {...mockItem.difficulty, type: GdDifficultyType.BASS}}} index={0}/>);
        expect(screen.getByText("BASS")).toBeTruthy();
    });

    it("renders ??? for a negative skill value", async () => {
        await render(<GdSkillListItem item={{...mockItem, skill: -1}} index={0}/>);
        expect(screen.getByText("???")).toBeTruthy();
    });
});
