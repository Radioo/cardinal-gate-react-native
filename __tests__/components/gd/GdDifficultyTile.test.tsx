import React from "react";
import {render, screen} from "@testing-library/react-native";
import GdDifficultyTile from "@/components/gd/GdDifficultyTile";
import {GdDifficulty} from "@/enums/gd-difficulty";
import {GdDifficultyType} from "@/enums/gd-difficulty-type";

describe("GdDifficultyTile", () => {
    it.each([
        [GdDifficulty.BASIC, "BSC"],
        [GdDifficulty.ADVANCED, "ADV"],
        [GdDifficulty.EXTREME, "EXT"],
        [GdDifficulty.MASTER, "MAS"],
        ["UNKNOWN" as GdDifficulty, "???"],
    ])("labels %s as %s with an unpadded level", async (difficulty, label) => {
        await render(<GdDifficultyTile difficulty={{type: GdDifficultyType.DRUM, difficulty, level: 649}}/>);
        expect(screen.getByText(label)).toBeTruthy();
        expect(screen.getByText("6.49")).toBeTruthy();
    });
});
