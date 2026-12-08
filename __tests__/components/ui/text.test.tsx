import React from "react";
import {render, screen} from "@testing-library/react-native";
import {Text} from "@/components/ui/text";

describe("Text", () => {
    it("applies heading role for h1 variant", async () => {
        await render(<Text variant="h1">Heading</Text>);
        const el = screen.getByText("Heading");
        expect(el.props.role).toBe("heading");
        expect(el.props["aria-level"]).toBe("1");
    });

    it("applies heading role for h2 variant", async () => {
        await render(<Text variant="h2">Sub Heading</Text>);
        const el = screen.getByText("Sub Heading");
        expect(el.props.role).toBe("heading");
        expect(el.props["aria-level"]).toBe("2");
    });

    it("applies no role for default variant", async () => {
        await render(<Text>Default</Text>);
        const el = screen.getByText("Default");
        expect(el.props.role).toBeUndefined();
    });
});
