import React from "react";
import {render, screen} from "@testing-library/react-native";
import {Text} from "react-native";
import PlayRowShell from "@/components/shared/play-row/PlayRowShell";
import {collectText} from "../../../helpers/tree-utils";
import {TestRendererJSON} from "../../../helpers/types";

const renderShell = (overrides: Partial<React.ComponentProps<typeof PlayRowShell>> = {}) =>
    render(
        <PlayRowShell
            difficulty={<Text>DIFF</Text>}
            title="Song Title"
            artist="Some Artist"
            score="3,412"
            grade="AA"
            lamp={<Text>LAMP</Text>}
            {...overrides}
        />,
    );

const texts = () => collectText(screen.toJSON() as TestRendererJSON);

describe("PlayRowShell", () => {
    it("renders title, artist, score and grade", async () => {
        await renderShell();
        expect(texts()).toEqual(expect.arrayContaining(["Song Title", "Some Artist", "3,412", "AA"]));
    });

    it("renders the difficulty and lamp slots", async () => {
        await renderShell();
        expect(texts()).toEqual(expect.arrayContaining(["DIFF", "LAMP"]));
    });

    it("renders the grade detail when given", async () => {
        await renderShell({gradeDetail: "85.30%"});
        expect(texts()).toContain("85.30%");
    });

    it("renders each stat label and value", async () => {
        await renderShell({stats: [{label: "PG", value: "1,602", width: 58}, {label: "GR", value: "208", width: 54}]});
        expect(texts()).toEqual(expect.arrayContaining(["PG", "1,602", "GR", "208"]));
    });

    it("gives every stat its fixed column width", async () => {
        await renderShell({stats: [{label: "PG", value: "1,602", width: 58}]});
        const cell = screen.getByTestId("play-stat-PG");
        const style = Object.assign({}, ...[cell.props.style].flat().filter(Boolean));
        expect(style.width).toBe(58);
    });

    it("keeps each number right beside its label", async () => {
        await renderShell({stats: [{label: "PG", value: "1,602", width: 58}]});
        const cell = screen.getByTestId("play-stat-PG");
        const style = Object.assign({}, ...[cell.props.style].flat().filter(Boolean));
        expect(style.gap).toBe(4);
        expect(style.justifyContent).not.toBe("space-between");
    });

    it("renders the action slot when given", async () => {
        await renderShell({action: <Text>ACTION</Text>});
        expect(texts()).toContain("ACTION");
    });

    it("places the action between the title and the score", async () => {
        await renderShell({action: <Text>ACTION</Text>});
        const order = texts();
        expect(order.indexOf("ACTION")).toBe(order.indexOf("Song Title") + 1);
        expect(order.indexOf("3,412")).toBe(order.indexOf("ACTION") + 1);
    });
});
