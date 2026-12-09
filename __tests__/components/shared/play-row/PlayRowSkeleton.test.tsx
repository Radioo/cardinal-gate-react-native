import React from "react";
import {render, screen} from "@testing-library/react-native";
import PlayRowSkeleton from "@/components/shared/play-row/PlayRowSkeleton";

const flatStyle = (style: unknown) => Object.assign({}, ...[style].flat().filter(Boolean));

describe("PlayRowSkeleton", () => {
    it("renders one placeholder per stat column", async () => {
        await render(<PlayRowSkeleton statWidths={[58, 54, 44]}/>);
        expect(screen.getAllByTestId("play-row-skeleton-stat")).toHaveLength(3);
    });

    it("gives each stat placeholder the real column width", async () => {
        await render(<PlayRowSkeleton statWidths={[58, 54]}/>);
        const widths = screen.getAllByTestId("play-row-skeleton-stat").map((cell) => flatStyle(cell.props.style).width);
        expect(widths).toEqual([58, 54]);
    });

    it("renders no stat placeholders when the game has none", async () => {
        await render(<PlayRowSkeleton statWidths={[]}/>);
        expect(screen.queryAllByTestId("play-row-skeleton-stat")).toHaveLength(0);
    });

    it("keeps the row padding and divider of a real row", async () => {
        await render(<PlayRowSkeleton statWidths={[]}/>);
        const style = flatStyle(screen.getByTestId("play-row-skeleton").props.style);
        expect(style).toMatchObject({paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1});
    });
});
