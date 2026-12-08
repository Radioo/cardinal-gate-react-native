import React from "react";
import {render, screen} from "@testing-library/react-native";

import Layout from "@/app/main/gd/_layout";

jest.mock("@/components/shared/layout/GameTabLayout", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: (props: Record<string, unknown>) => createElement("View", props)};
});

jest.mock("lucide-react-native", () => ({User: "User", List: "List"}));

describe("GD Layout", () => {
    it("renders without crashing", async () => {
        await render(<Layout />);
        expect(screen.toJSON()).toBeTruthy();
    });
});
