import React from "react";
import {Text} from "react-native";
import {render, screen} from "@testing-library/react-native";
import {UseQueryResult} from "@tanstack/react-query";
import PaginatedPlaysList from "@/components/shared/layout/PaginatedPlaysList";
import {getNumColumns} from "@/lib/plays-per-page";

jest.mock("@/hooks/usePullToRefresh", () => ({
    __esModule: true,
    default: () => ({refreshing: false, handleRefresh: jest.fn()}),
}));

jest.mock("lucide-react-native", () => {
    const ReactLib = require("react");
    return {
        ChevronLeft: (props: Record<string, unknown>) => ReactLib.createElement("View", props),
        ChevronRight: (props: Record<string, unknown>) => ReactLib.createElement("View", props),
        ChevronsLeft: (props: Record<string, unknown>) => ReactLib.createElement("View", props),
        ChevronsRight: (props: Record<string, unknown>) => ReactLib.createElement("View", props),
    };
});

jest.mock("@/components/shared/modal/SetPageModal", () => {
    const ReactLib = require("react");
    return () => ReactLib.createElement("View");
});

const mockListMounted = jest.fn();
jest.mock("react-native-reanimated", () => {
    const {FlatList} = require("react-native");
    const {createElement, useEffect} = require("react");
    const CountedFlatList = (props: Record<string, unknown>) => {
        useEffect(() => {
            mockListMounted();
        }, []);
        return createElement(FlatList, props);
    };
    return {__esModule: true, default: {FlatList: CountedFlatList}};
});

jest.mock("@/hooks/useSkeletonPulse", () => ({
    __esModule: true,
    default: (active: boolean) => ({visible: active, pulseStyle: {}}),
}));

jest.mock("@/components/shared/feedback/ErrorScreen", () => {
    const ReactLib = require("react");
    return {__esModule: true, default: (props: {error: Error}) => ReactLib.createElement("View", {testID: "error-screen", message: props.error.message})};
});

type Resp = {plays: string[]; pages: number};

function mockQuery(partial: Partial<UseQueryResult<Resp>>): UseQueryResult<Resp> {
    return {
        data: partial.data,
        isPending: false,
        isError: false,
        error: null,
        refetch: jest.fn().mockResolvedValue(undefined),
        ...partial,
    } as unknown as UseQueryResult<Resp>;
}

describe("PaginatedPlaysList", () => {
    const renderItem = (item: string) => <Text>{item}</Text>;
    const renderSkeleton = (index: number) => <Text>{`skeleton-${index}`}</Text>;

    it("renders the skeleton when query is pending", async () => {
        await render(
            <PaginatedPlaysList<string>
                query={mockQuery({isPending: true})}
                page={1}
                onPageChange={jest.fn()}
                renderItem={renderItem}
                renderSkeleton={renderSkeleton}
            />,
        );
        expect(screen.getByTestId("plays-skeleton")).toBeTruthy();
        expect(screen.getByText("skeleton-0")).toBeTruthy();
        expect(screen.getByLabelText("Loading plays")).toBeTruthy();
        expect(screen.queryByTestId("plays-list")).toBeNull();
    });

    it("renders ErrorScreen when query has errored", async () => {
        await render(
            <PaginatedPlaysList<string>
                query={mockQuery({isError: true, error: new Error("Something went wrong")})}
                page={1}
                onPageChange={jest.fn()}
                renderItem={renderItem}
                renderSkeleton={renderSkeleton}
            />,
        );
        const errorScreen = screen.getByTestId("error-screen");
        expect(errorScreen.props.message).toBe("Something went wrong");
    });

    it("renders Pagination with the current page when data is loaded", async () => {
        await render(
            <PaginatedPlaysList<string>
                query={mockQuery({data: {plays: [], pages: 5}})}
                page={3}
                onPageChange={jest.fn()}
                renderItem={renderItem}
                renderSkeleton={renderSkeleton}
            />,
        );
        expect(screen.getByText("3")).toBeTruthy();
    });

    it("renders FlatList when not pending and not error", async () => {
        await render(
            <PaginatedPlaysList<string>
                query={mockQuery({data: {plays: ["Play 1", "Play 2"], pages: 2}})}
                page={1}
                onPageChange={jest.fn()}
                renderItem={renderItem}
                renderSkeleton={renderSkeleton}
            />,
        );
        expect(screen.queryByTestId("plays-skeleton")).toBeNull();
        expect(screen.getByText("Play 1")).toBeTruthy();
        expect(screen.queryAllByTestId("error-screen").length).toBe(0);
    });

    it("shows loaded plays in a fresh list so they never inherit the skeleton's faded look", async () => {
        const renderList = (query: UseQueryResult<Resp>) => (
            <PaginatedPlaysList<string>
                query={query}
                page={1}
                onPageChange={jest.fn()}
                renderItem={renderItem}
                renderSkeleton={renderSkeleton}
            />
        );
        const {rerender} = await render(renderList(mockQuery({isPending: true})));
        mockListMounted.mockClear();
        await rerender(renderList(mockQuery({data: {plays: ["Play 1"], pages: 1}})));
        expect(screen.getByText("Play 1")).toBeTruthy();
        expect(mockListMounted).toHaveBeenCalledTimes(1);
    });

    it("fades the previous page while the next one loads", async () => {
        await render(
            <PaginatedPlaysList<string>
                query={mockQuery({data: {plays: ["Play 1"], pages: 2}, isPlaceholderData: true})}
                page={2}
                onPageChange={jest.fn()}
                renderItem={renderItem}
                renderSkeleton={renderSkeleton}
            />,
        );
        expect(screen.getByText("Play 1")).toBeTruthy();
        expect(screen.queryByText("skeleton-0")).toBeNull();
        expect(screen.getByTestId("plays-list")).toHaveStyle({opacity: 0.5});
    });

    it("shows the current page at full opacity", async () => {
        await render(
            <PaginatedPlaysList<string>
                query={mockQuery({data: {plays: ["Play 1"], pages: 2}, isPlaceholderData: false})}
                page={1}
                onPageChange={jest.fn()}
                renderItem={renderItem}
                renderSkeleton={renderSkeleton}
            />,
        );
        expect(screen.getByTestId("plays-list")).not.toHaveStyle({opacity: 0.5});
    });

    it("drops the divider under the last row only when the page is fitted to the window", async () => {
        const query = mockQuery({data: {plays: ["Play 1", "Play 2"], pages: 1}});
        const props = {query, page: 1, onPageChange: jest.fn(), renderItem, renderSkeleton};
        const {rerender} = await render(<PaginatedPlaysList<string> {...props} fit={{perPage: 2, topInset: 20}}/>);
        const [first, last] = screen.getAllByTestId("play-cell");
        expect(first).not.toHaveStyle({overflow: "hidden"});
        expect(last).toHaveStyle({overflow: "hidden"});
        await rerender(<PaginatedPlaysList<string> {...props}/>);
        expect(screen.getAllByTestId("play-cell")[1]).not.toHaveStyle({overflow: "hidden"});
    });

    describe("getNumColumns", () => {
        it("returns 1 for narrow phone widths", () => {
            expect(getNumColumns(360)).toBe(1);
            expect(getNumColumns(379)).toBe(1);
        });

        it("returns 2 once the window is at least twice the min card width", () => {
            expect(getNumColumns(760)).toBe(2);
            expect(getNumColumns(800)).toBe(2);
        });

        it("returns 3 at typical desktop widths", () => {
            expect(getNumColumns(1140)).toBe(3);
            expect(getNumColumns(1280)).toBe(3);
        });

        it("returns 4 at large desktop widths", () => {
            expect(getNumColumns(1520)).toBe(4);
            expect(getNumColumns(1920)).toBe(5);
        });

        it("returns at least 1 column for any positive width", () => {
            expect(getNumColumns(50)).toBe(1);
            expect(getNumColumns(1)).toBe(1);
            expect(getNumColumns(0)).toBe(1);
        });
    });
});
