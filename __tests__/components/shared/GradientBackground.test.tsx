import React from "react";
import {render, screen} from "@testing-library/react-native";
import {StyleSheet} from "react-native";
import GradientBackground from "@/components/shared/GradientBackground";

jest.mock("@/hooks/useColorScheme", () => ({useColorScheme: () => "light"}));
jest.mock("@/store/theme", () => ({
    useThemeStore: () => ({primaryColor: "#3b82f6"}),
}));

describe("GradientBackground", () => {
    it("fades the primary color out from the top and the left on native", async () => {
        await render(<GradientBackground />);
        const style = StyleSheet.flatten(screen.getByTestId("gradient-background").props.style);
        const image: string = style.experimental_backgroundImage;
        expect(image).toContain("linear-gradient(to right, rgba(59, 130, 246, 0.08) 0%");
        expect(image).toContain("linear-gradient(to bottom, rgba(59, 130, 246, 0.08) 0%");
        expect(image).toContain("rgba(59, 130, 246, 0) 70%");
    });
});
