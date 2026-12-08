import React from "react";
import {render, screen} from "@testing-library/react-native";

import Layout from "@/app/main/iidx/_layout";

jest.mock("@/components/shared/layout/GameTabLayout", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: (props: Record<string, unknown>) => createElement("View", props)};
});

describe("IIDX Layout", () => {
    it("renders without crashing", async () => {
        await render(<Layout />);
        expect(screen.toJSON()).toBeTruthy();
    });
});
