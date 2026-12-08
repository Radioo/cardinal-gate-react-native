import React from "react";
import {render, screen, fireEvent} from "@testing-library/react-native";
import {Button} from "@/components/ui/button";
import {Text} from "@/components/ui/text";

describe("Button", () => {
    it("has button role", async () => {
        await render(
            <Button testID="btn">
                <Text>Action</Text>
            </Button>
        );
        const btn = screen.getByTestId("btn");
        expect(btn.props.role).toBe("button");
    });

    it("handles press events", async () => {
        const onPress = jest.fn();
        await render(
            <Button testID="btn" onPress={onPress}>
                <Text>Press</Text>
            </Button>
        );
        await fireEvent.press(screen.getByTestId("btn"));
        expect(onPress).toHaveBeenCalledTimes(1);
    });
});
