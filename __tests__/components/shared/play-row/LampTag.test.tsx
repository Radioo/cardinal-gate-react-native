import React from "react";
import {render, screen} from "@testing-library/react-native";
import LampTag, {LAMP_TAG_WIDTH} from "@/components/shared/play-row/LampTag";

const flatten = (style: unknown) => Object.assign({}, ...[style].flat().filter(Boolean)) as Record<string, unknown>;

describe("LampTag", () => {
    it("renders its text", async () => {
        await render(<LampTag text="HARD CLEAR" color="#9aa0a6"/>);
        expect(screen.getByText("HARD CLEAR")).toBeTruthy();
    });

    it("uses the same fixed width for every lamp", async () => {
        await render(<LampTag text="CLEAR" color="#2dafff"/>);
        const short = flatten(screen.getByText("CLEAR").parent?.props.style).width;
        await render(<LampTag text="ASSIST CLEAR" color="#c63bc6"/>);
        const long = flatten(screen.getByText("ASSIST CLEAR").parent?.props.style).width;
        expect(short).toBe(LAMP_TAG_WIDTH);
        expect(long).toBe(LAMP_TAG_WIDTH);
    });
});
