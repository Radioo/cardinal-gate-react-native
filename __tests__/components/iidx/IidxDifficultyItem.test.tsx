import React from "react";
import {render, screen} from "@testing-library/react-native";
import IidxDifficultyItem from "@/components/iidx/IidxDifficultyItem";
import {IidxDifficulty} from "@/enums/iidx-difficulty";

describe("IidxDifficultyItem", () => {
    it("renders the short difficulty label for an SP chart", async () => {
        await render(<IidxDifficultyItem difficulty={IidxDifficulty.SPA} level={12}/>);
        expect(screen.getByText("SPA")).toBeTruthy();
    });

    it("renders the short difficulty label for a DP chart", async () => {
        await render(<IidxDifficultyItem difficulty={IidxDifficulty.DPN} level={7}/>);
        expect(screen.getByText("DPN")).toBeTruthy();
    });

    it("renders a two-digit level as-is", async () => {
        await render(<IidxDifficultyItem difficulty={IidxDifficulty.SPA} level={12}/>);
        expect(screen.getByText("12")).toBeTruthy();
    });

    it("zero-pads single-digit levels", async () => {
        await render(<IidxDifficultyItem difficulty={IidxDifficulty.SPN} level={7}/>);
        expect(screen.getByText("07")).toBeTruthy();
    });
});
