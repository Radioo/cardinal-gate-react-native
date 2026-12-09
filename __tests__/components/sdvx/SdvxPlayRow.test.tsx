import React from "react";
import {render, screen} from "@testing-library/react-native";
import SdvxPlayRow, {SdvxPlayRowSkeleton} from "@/components/sdvx/SdvxPlayRow";
import {SdvxPlay} from "@/types/sdvx-play";
import {SdvxDifficulty} from "@/enums/sdvx-difficulty";
import {SdvxClearType} from "@/enums/sdvx-clear-type";
import {TestRendererJSON} from "../../helpers/types";
import {collectText} from "../../helpers/tree-utils";

jest.mock("@/components/sdvx/SdvxDifficultyItem", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: (props: Record<string, unknown>) => createElement("View", {testID: "sdvx-difficulty", ...props})};
});

jest.mock("@/components/sdvx/SdvxClearTypeItem", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: (props: Record<string, unknown>) => createElement("View", {testID: "sdvx-clear-type", ...props})};
});

const mockPlay: SdvxPlay = {
    id: 1,
    title: "Test Song",
    artist: "Test Artist",
    difficulty: SdvxDifficulty.EXHAUST,
    level: 18,
    clear_type: SdvxClearType.CLEAR,
    score: 9800000,
    ex_score: 1500,
    grade: "S",
};

describe("SdvxPlayRow", () => {
    it("renders the song title", async () => {
        await render(<SdvxPlayRow play={mockPlay}/>);
        const tree = screen.toJSON() as TestRendererJSON;
        const texts = collectText(tree);
        expect(texts).toContain("Test Song");
    });

    it("renders the artist under the title", async () => {
        await render(<SdvxPlayRow play={mockPlay}/>);
        const tree = screen.toJSON() as TestRendererJSON;
        const texts = collectText(tree);
        expect(texts).toContain("Test Artist");
    });

    it("renders the grade", async () => {
        await render(<SdvxPlayRow play={mockPlay}/>);
        const tree = screen.toJSON() as TestRendererJSON;
        const texts = collectText(tree);
        expect(texts).toContain("S");
    });

    it("renders the formatted score", async () => {
        await render(<SdvxPlayRow play={mockPlay}/>);
        const tree = screen.toJSON() as TestRendererJSON;
        const texts = collectText(tree);
        expect(texts).toContain("9,800,000");
    });

    it("renders the EX stat when ex_score is non-zero", async () => {
        await render(<SdvxPlayRow play={mockPlay}/>);
        const tree = screen.toJSON() as TestRendererJSON;
        const texts = collectText(tree);
        expect(texts).toContain("EX");
        expect(texts).toContain("1,500");
    });

    it("does not render the EX stat when ex_score is 0", async () => {
        await render(<SdvxPlayRow play={{...mockPlay, ex_score: 0} as SdvxPlay}/>);
        const tree = screen.toJSON() as TestRendererJSON;
        const texts = collectText(tree);
        expect(texts.some(t => t.includes("EX"))).toBe(false);
    });

    it("does not render the EX stat when ex_score is null", async () => {
        await render(<SdvxPlayRow play={{...mockPlay, ex_score: null} as unknown as SdvxPlay}/>);
        const tree = screen.toJSON() as TestRendererJSON;
        const texts = collectText(tree);
        expect(texts.some(t => t.includes("EX"))).toBe(false);
    });

    it("passes correct props to the difficulty component", async () => {
        await render(<SdvxPlayRow play={mockPlay}/>);
        const diffItem = screen.getByTestId("sdvx-difficulty");
        expect(diffItem.props.difficulty).toBe(SdvxDifficulty.EXHAUST);
        expect(diffItem.props.level).toBe(18);
    });

    it("passes correct clear type to the clear type component", async () => {
        await render(<SdvxPlayRow play={mockPlay}/>);
        const clearItem = screen.getByTestId("sdvx-clear-type");
        expect(clearItem.props.clearType).toBe(SdvxClearType.CLEAR);
    });

    it("shapes its skeleton after the EX column", async () => {
        await render(<SdvxPlayRowSkeleton variant={0}/>);
        const widths = screen.getAllByTestId("play-row-skeleton-stat")
            .map((cell) => Object.assign({}, ...[cell.props.style].flat().filter(Boolean)).width);
        expect(widths).toEqual([58]);
    });
});
