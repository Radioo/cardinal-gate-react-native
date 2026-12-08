import React from "react";
import {render, screen} from "@testing-library/react-native";

import Iidx from "@/app/main/debug/iidx";

jest.mock("@/components/iidx/IidxDifficultyItem", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: (props: Record<string, unknown>) => createElement("View", props)};
});

describe("Debug Iidx", () => {
    it("renders without crashing", async () => {
        await render(<Iidx />);
        expect(screen.toJSON()).toBeTruthy();
    });
});
