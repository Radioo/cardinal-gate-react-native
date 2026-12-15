import React from "react";
import {render, screen} from "@testing-library/react-native";
import {TestRendererJSON} from "../../../../helpers/types";
import {collectText} from "../../../../helpers/tree-utils";

import Profile from "@/app/main/(pages)/iidx/profile";

let mockUseIidxProfile: jest.Mock;

jest.mock("@/hooks/queries/useIidxProfile", () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockUseIidxProfile(...args),
}));

jest.mock("@/hooks/usePullToRefresh", () => ({
    __esModule: true,
    default: () => ({refreshing: false, handleRefresh: jest.fn()}),
}));

jest.mock("@/services/game", () => ({formatArcadeId: (id: number) => `${String(id).slice(0, 4)}-${String(id).slice(4, 8)}`}));

jest.mock("@/components/shared/feedback/FullScreenLoader", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: () => createElement("View", {testID: "loader"})};
});

jest.mock("@/components/shared/feedback/ErrorScreen", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: ({error}: {error: Error}) => createElement("View", {testID: "error"}, createElement("Text", null, error.message))};
});

describe("IIDX Profile", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("displays DJ name and formatted arcade ID", async () => {
        mockUseIidxProfile = jest.fn(() => ({
            data: {
                dj_name: "TURNTABLE",
                iidx_id: 12345678,
                sp_play_count: 100,
                dp_play_count: 50,
                sp_class: "10th Dan",
                dp_class: "7th Dan",
                key_count: 10000,
                scratch_count: 5000,
            },
            isPending: false,
            isError: false,
            error: null,
            refetch: jest.fn(),
        }));
        await render(<Profile />);
        const tree = screen.toJSON() as TestRendererJSON;
        const allText = collectText(tree);
        expect(allText).toContain("DJ TURNTABLE");
        expect(allText).toContain("1234-5678");
    });

    it("displays class information", async () => {
        mockUseIidxProfile = jest.fn(() => ({
            data: {
                dj_name: "TEST",
                iidx_id: 12345678,
                sp_play_count: 100,
                dp_play_count: 50,
                sp_class: "Kaiden",
                dp_class: "10th Dan",
                key_count: 10000,
                scratch_count: 5000,
            },
            isPending: false,
            isError: false,
            error: null,
            refetch: jest.fn(),
        }));
        await render(<Profile />);
        const tree = screen.toJSON() as TestRendererJSON;
        const allText = collectText(tree);
        expect(allText.some(t => t.includes("Kaiden"))).toBe(true);
        expect(allText.some(t => t.includes("10th Dan"))).toBe(true);
    });

    it("displays play and input counts with separators", async () => {
        mockUseIidxProfile = jest.fn(() => ({
            data: {
                dj_name: "TEST",
                iidx_id: 12345678,
                sp_play_count: 1180,
                dp_play_count: 54,
                sp_class: 10,
                dp_class: 4,
                key_count: 2456789,
                scratch_count: 98765,
            },
            isPending: false,
            isError: false,
            error: null,
            refetch: jest.fn(),
        }));
        await render(<Profile />);
        for (const value of ["1,180", "54", "2,456,789", "98,765"]) {
            expect(screen.getByText(value)).toBeTruthy();
        }
    });
});
