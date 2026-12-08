import React from "react";
import {render, screen} from "@testing-library/react-native";
import AnimatedClearChip from "@/components/shared/chip/AnimatedClearChip";

jest.mock("react-native-reanimated", () => {
    const {createElement} = require("react");
    const {View, Text} = require("react-native");
    return {
        __esModule: true,
        useSharedValue: (v: number) => ({value: v}),
        useAnimatedStyle: (fn: () => Record<string, unknown>) => fn(),
        withTiming: (v: number) => v,
        withRepeat: (v: number) => v,
        interpolateColor: (_value: number, _stops: number[], colors: string[]) => colors[0],
        default: {
            View: (props: Record<string, unknown>) => createElement(View, props),
            Text: (props: Record<string, unknown>) => createElement(Text, props),
        },
    };
});

let mockScheme: "light" | "dark" = "dark";

jest.mock("@/hooks/useTheme", () => ({
    __esModule: true,
    default: () => ({scheme: mockScheme}),
}));

const LIGHT = {bg: ["#a", "#b", "#c", "#a"], text: ["#x", "#y", "#z", "#x"], border: ["#p", "#q", "#r", "#p"]};
const DARK = {bg: ["#1", "#2", "#3", "#1"], text: ["#4", "#5", "#6", "#4"], border: ["#7", "#8", "#9", "#7"]};

describe("AnimatedClearChip", () => {
    it("forwards the style prop to the outer chip", async () => {
        await render(
            <AnimatedClearChip label="X" height={22} light={LIGHT} dark={DARK} style={{marginLeft: 7}}/>,
        );
        const text = screen.getByText("X");
        let node: {parent: typeof text | null; props?: {style?: unknown}} | null = (text as {parent: typeof text | null}).parent;
        let found = false;
        while (node) {
            const style = node.props?.style;
            const flat = Array.isArray(style) ? style : [style];
            if (flat.some((s: {marginLeft?: number} | undefined) => s && s.marginLeft === 7)) {
                found = true;
                break;
            }
            node = (node as {parent: typeof text | null}).parent;
        }
        expect(found).toBe(true);
    });

    const flatten = (style: unknown) => Object.assign({}, ...(Array.isArray(style) ? style : [style]).filter(Boolean)) as Record<string, string>;
    const colours = () => {
        const text = screen.getByText("X");
        return {text: flatten(text.props.style).color, chip: flatten((text.parent as typeof text).props.style)};
    };

    it("animates through the light palette in light mode", async () => {
        mockScheme = "light";
        await render(<AnimatedClearChip label="X" height={22} light={LIGHT} dark={DARK}/>);
        const {text, chip} = colours();
        expect(text).toBe(LIGHT.text[0]);
        expect(chip.backgroundColor).toBe(LIGHT.bg[0]);
        expect(chip.borderColor).toBe(LIGHT.border[0]);
    });

    it("animates through the dark palette in dark mode", async () => {
        mockScheme = "dark";
        await render(<AnimatedClearChip label="X" height={22} light={LIGHT} dark={DARK}/>);
        const {text, chip} = colours();
        expect(text).toBe(DARK.text[0]);
        expect(chip.backgroundColor).toBe(DARK.bg[0]);
        expect(chip.borderColor).toBe(DARK.border[0]);
    });
});
