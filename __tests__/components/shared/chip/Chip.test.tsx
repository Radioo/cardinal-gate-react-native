import React from "react";
import {render, screen} from "@testing-library/react-native";
import Chip from "@/components/shared/chip/Chip";
import {collectText, findAll} from "../../../helpers/tree-utils";
import {TestRendererJSON} from "../../../helpers/types";

describe("Chip", () => {
    it("renders all segments in order", async () => {
        await render(
            <Chip
                height={22}
                border="#000"
                segments={[
                    {text: "SP", background: "#aaa", textColor: "#000", textStyle: "stamp"},
                    {text: "NORMAL", background: "#bbb", textColor: "#000"},
                    {text: "07", background: "#ccc", textColor: "#fff", textStyle: "mono"},
                ]}
            />,
        );
        const tree = screen.toJSON() as TestRendererJSON;
        const texts = collectText(tree);
        expect(texts).toContain("SP");
        expect(texts).toContain("NORMAL");
        expect(texts).toContain("07");
    });

    it("applies the border color to the outer chip", async () => {
        await render(
            <Chip
                height={22}
                border="#ff0000"
                segments={[{text: "X", background: "#000", textColor: "#fff"}]}
            />,
        );
        const tree = screen.toJSON() as TestRendererJSON;
        const outerStyles = Array.isArray(tree.props.style) ? tree.props.style : [tree.props.style];
        const merged = Object.assign({}, ...outerStyles.filter(Boolean) as object[]) as {borderColor?: string};
        expect(merged.borderColor).toBe("#ff0000");
    });

    const SEGMENTS = [
        {text: "A", background: "#111", textColor: "#fff"},
        {text: "B", background: "#222", textColor: "#fff"},
        {text: "C", background: "#333", textColor: "#fff"},
    ];
    const outerStyle = () => {
        const tree = screen.toJSON() as TestRendererJSON;
        const styles = Array.isArray(tree.props.style) ? tree.props.style : [tree.props.style];
        return Object.assign({}, ...styles.filter(Boolean) as object[]) as {alignSelf?: string};
    };
    const dividers = () => findAll(screen.toJSON() as TestRendererJSON, n =>
        n.type === "View" && (n.props.style as {width?: number} | undefined)?.width === 1);

    it("draws a divider between each pair of segments", async () => {
        await render(<Chip height={22} border="#000" segments={SEGMENTS}/>);
        expect(dividers()).toHaveLength(SEGMENTS.length - 1);
    });

    it("draws no dividers when they are turned off", async () => {
        await render(<Chip height={22} border="#000" showDividers={false} segments={SEGMENTS}/>);
        expect(dividers()).toHaveLength(0);
    });

    it("shrinks to its content with the tight layout", async () => {
        await render(<Chip height={22} border="#000" layout="tight" segments={SEGMENTS}/>);
        expect(outerStyle().alignSelf).toBe("flex-start");
    });

    it("stretches with the default fill layout", async () => {
        await render(<Chip height={22} border="#000" segments={SEGMENTS}/>);
        expect(outerStyle().alignSelf).toBeUndefined();
    });

    it("styles a segment without a text style like a label segment", async () => {
        await render(
            <Chip
                height={22}
                border="#000"
                segments={[
                    {text: "Default", background: "#111", textColor: "#fff"},
                    {text: "Label", background: "#111", textColor: "#fff", textStyle: "label"},
                    {text: "Mono", background: "#111", textColor: "#fff", textStyle: "mono"},
                ]}
            />,
        );
        const props = (text: string) => {
            const {className, style} = screen.getByText(text).props;
            return {className, style};
        };
        expect(props("Default")).toEqual(props("Label"));
        expect(props("Mono")).not.toEqual(props("Label"));
    });

    it("uses the segment's own horizontal padding when given", async () => {
        await render(
            <Chip
                height={22}
                border="#000"
                segments={[
                    {text: "Default", background: "#111", textColor: "#fff"},
                    {text: "Custom", background: "#222", textColor: "#fff", paddingHorizontal: 3},
                ]}
            />,
        );
        const padding = (background: string) => findAll(screen.toJSON() as TestRendererJSON, n =>
            (n.props.style as {backgroundColor?: string} | undefined)?.backgroundColor === background)
            .map(n => (n.props.style as {paddingHorizontal?: number}).paddingHorizontal)[0];
        expect(padding("#222")).toBe(3);
        expect(padding("#111")).not.toBe(3);
    });
});
