import React from "react";
import {render, screen} from "@testing-library/react-native";
import SdvxDifficultyItem from "@/components/sdvx/SdvxDifficultyItem";
import {SdvxDifficulty} from "@/enums/sdvx-difficulty";

describe("SdvxDifficultyItem", () => {
    it("renders a two-digit level as-is", async () => {
        await render(<SdvxDifficultyItem difficulty={SdvxDifficulty.MAXIMUM} level={20}/>);
        expect(screen.getByText("20")).toBeTruthy();
    });

    it("zero-pads single-digit levels", async () => {
        await render(<SdvxDifficultyItem difficulty={SdvxDifficulty.NOVICE} level={5}/>);
        expect(screen.getByText(SdvxDifficulty.NOVICE)).toBeTruthy();
        expect(screen.getByText("05")).toBeTruthy();
    });

    it("shows a three-digit level as a decimal", async () => {
        await render(<SdvxDifficultyItem difficulty={SdvxDifficulty.EXCEED} level={182}/>);
        expect(screen.getByText("18.2")).toBeTruthy();
    });

    it("shows a three-digit level ending in zero without a decimal", async () => {
        await render(<SdvxDifficultyItem difficulty={SdvxDifficulty.EXCEED} level={170}/>);
        expect(screen.getByText("17")).toBeTruthy();
        expect(screen.queryByText("17.0")).toBeNull();
    });
});
