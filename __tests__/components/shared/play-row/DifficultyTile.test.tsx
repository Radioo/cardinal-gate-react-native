import React from "react";
import {render, screen} from "@testing-library/react-native";
import DifficultyTile from "@/components/shared/play-row/DifficultyTile";

describe("DifficultyTile", () => {
    it("renders the label", async () => {
        await render(<DifficultyTile label="MXM" level="18" color="#99aacc"/>);
        expect(screen.getByText("MXM")).toBeTruthy();
    });

    it("zero-pads single-digit levels", async () => {
        await render(<DifficultyTile label="SPN" level="5" color="#3a85b8"/>);
        expect(screen.getByText("05")).toBeTruthy();
    });

    it("renders a decimal level with its fraction", async () => {
        await render(<DifficultyTile label="MXM" level="18.2" color="#99aacc"/>);
        expect(screen.getByText("18.2")).toBeTruthy();
    });

    it("renders the fraction smaller than the whole level", async () => {
        await render(<DifficultyTile label="MXM" level="9.5" color="#99aacc"/>);
        expect(screen.getByText("09.5")).toBeTruthy();
        expect(screen.getByText(".5")).toHaveStyle({fontSize: 11});
    });
});
