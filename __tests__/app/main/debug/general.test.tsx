import React from "react";
import {render, screen} from "@testing-library/react-native";

import General from "@/app/main/debug/general";

jest.mock("@/components/shared/modal/ShareImageModal", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: (props: Record<string, unknown>) => createElement("View", props)};
});

describe("Debug General", () => {
    it("renders without crashing", async () => {
        await render(<General />);
        expect(screen.toJSON()).toBeTruthy();
    });
});
