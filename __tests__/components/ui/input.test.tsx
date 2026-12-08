import React from "react";
import {render, screen, fireEvent} from "@testing-library/react-native";
import {Input} from "@/components/ui/input";

describe("Input", () => {
    it("handles text change", async () => {
        const onChange = jest.fn();
        await render(<Input testID="input" onChangeText={onChange} />);
        await fireEvent.changeText(screen.getByTestId("input"), "hello");
        expect(onChange).toHaveBeenCalledWith("hello");
    });
});
