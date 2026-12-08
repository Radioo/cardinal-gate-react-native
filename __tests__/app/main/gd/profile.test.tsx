import React from "react";
import {render, screen} from "@testing-library/react-native";
import {TestRendererJSON} from "../../../helpers/types";
import {collectText} from "../../../helpers/tree-utils";

import Profile from "@/app/main/gd/profile";

let mockUseGdProfile: jest.Mock;

jest.mock("@/hooks/queries/useGdProfile", () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockUseGdProfile(...args),
}));

jest.mock("@/hooks/usePullToRefresh", () => ({
    __esModule: true,
    default: () => ({refreshing: false, handleRefresh: jest.fn()}),
}));

jest.mock("lucide-react-native", () => {
    const {createElement} = require("react");
    return {
        User: (props: Record<string, unknown>) => createElement("View", {...props, testID: "icon-user"}),
    };
});

jest.mock("@/components/shared/feedback/FullScreenLoader", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: () => createElement("View", {testID: "loader"})};
});

jest.mock("@/components/shared/feedback/ErrorScreen", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: ({error}: {error: Error}) => createElement("View", {testID: "error"}, createElement("Text", null, error.message))};
});

describe("GD Profile", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("displays the player name when data is loaded", async () => {
        mockUseGdProfile = jest.fn(() => ({
            data: {name: "GUITAR_HERO"},
            isPending: false,
            isError: false,
            error: null,
            refetch: jest.fn(),
        }));
        await render(<Profile />);
        const tree = screen.toJSON() as TestRendererJSON;
        const allText = collectText(tree);
        expect(allText).toContain("GUITAR_HERO");
    });
});
