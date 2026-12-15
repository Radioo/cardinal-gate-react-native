import React from "react";
import {fireEvent, render, screen} from "@testing-library/react-native";
import {TestRendererJSON} from "../../helpers/types";
import {collectText} from "../../helpers/tree-utils";
import PlayCounts from "@/components/shared/PlayCounts";

const mockPush = jest.fn();
const mockUseSummary = jest.fn();
const mockUseUserData = jest.fn();

jest.mock("expo-router", () => ({
    router: {push: (...args: unknown[]) => mockPush(...args)},
}));

jest.mock("@/hooks/queries/useSummary", () => ({
    __esModule: true,
    default: () => mockUseSummary(),
}));

jest.mock("@/hooks/queries/useUserData", () => ({
    __esModule: true,
    default: () => mockUseUserData(),
}));

function mockPlayCounts(playCounts: {game: string; count: number}[]) {
    mockUseSummary.mockReturnValue({data: {play_counts: playCounts}, isPending: false, isError: false});
}

beforeEach(() => {
    mockPush.mockClear();
    mockUseUserData.mockReturnValue({data: {profiles: {iidx: 1, sdvx: null, gd: 3, ddr: 4}}});
});

describe("PlayCounts", () => {
    it("renders loading state when isPending is true", async () => {
        mockUseSummary.mockReturnValue({
            data: undefined,
            isPending: true,
        });
        await render(<PlayCounts />);
        const tree = screen.toJSON() as TestRendererJSON;
        const texts = collectText(tree);
        expect(texts.find(t => t.includes("plays"))).toBeUndefined();
    });

    it("renders play count items with series names", async () => {
        mockUseSummary.mockReturnValue({
            data: {
                play_counts: [
                    {game: "iidx", count: 100},
                    {game: "sdvx", count: 200},
                ],
            },
            isPending: false,
        });
        await render(<PlayCounts />);
        const tree = screen.toJSON() as TestRendererJSON;
        const texts = collectText(tree);
        expect(texts).toContain("beatmania IIDX");
        expect(texts).toContain("SOUND VOLTEX");
    });

    it("renders formatted play counts with thousands separators", async () => {
        mockUseSummary.mockReturnValue({
            data: {
                play_counts: [
                    {game: "iidx", count: 12345},
                ],
            },
            isPending: false,
        });
        await render(<PlayCounts />);
        const tree = screen.toJSON() as TestRendererJSON;
        const texts = collectText(tree);
        expect(texts.find(t => t.includes("12,345"))).toBeTruthy();
    });

    it("renders error state when isError is true", async () => {
        mockUseSummary.mockReturnValue({
            data: undefined,
            isPending: false,
            isError: true,
            error: new Error("Network error"),
            refetch: jest.fn(),
        });
        await render(<PlayCounts />);
        const tree = screen.toJSON() as TestRendererJSON;
        const texts = collectText(tree);
        expect(texts.find(t => t.includes("Network error"))).toBeTruthy();
    });

    it("shows the total plays and play time", async () => {
        mockPlayCounts([{game: "iidx", count: 1000}, {game: "gd", count: 500}]);
        await render(<PlayCounts />);
        expect(screen.getByText("1,500")).toBeTruthy();
        expect(screen.getByText("About 50 hours of play time")).toBeTruthy();
    });

    it("lists the most played game first with its share of the total", async () => {
        mockPlayCounts([{game: "gd", count: 25}, {game: "iidx", count: 75}]);
        await render(<PlayCounts />);
        expect(screen.getAllByText(/%$/).map((share) => share.props.children)).toEqual(["75%", "25%"]);
        expect(screen.getAllByTestId("play-share-bar")[0]).toHaveStyle({width: "75%"});
    });

    it("shows a tiny share as less than one percent", async () => {
        mockPlayCounts([{game: "iidx", count: 9999}, {game: "gd", count: 1}]);
        await render(<PlayCounts />);
        expect(screen.getByText("<1%")).toBeTruthy();
    });

    it("shows empty shares when nothing has been played", async () => {
        mockPlayCounts([{game: "iidx", count: 0}]);
        await render(<PlayCounts />);
        expect(screen.getByText("0%")).toBeTruthy();
        expect(screen.getByTestId("play-share-bar")).toHaveStyle({width: "0%"});
    });

    it("opens a game when its card is pressed", async () => {
        mockPlayCounts([{game: "gd", count: 25}]);
        await render(<PlayCounts />);
        await fireEvent.press(screen.getByRole("button", {name: /Open GITADORA/}));
        expect(mockPush).toHaveBeenCalledWith("/main/gd/profile");
    });

    it("does not link games without a page or a profile", async () => {
        mockPlayCounts([{game: "ddr", count: 42}, {game: "sdvx", count: 10}]);
        await render(<PlayCounts />);
        expect(screen.getByText("DanceDanceRevolution")).toBeTruthy();
        expect(screen.getByText("SOUND VOLTEX")).toBeTruthy();
        expect(screen.queryByRole("button")).toBeNull();
    });
});
