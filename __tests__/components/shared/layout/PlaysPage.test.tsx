import React from "react";
import {act, fireEvent, render, screen} from "@testing-library/react-native";
import {Platform} from "react-native";

import PlaysPage from "@/components/shared/layout/PlaysPage";

let mockIsLargeScreen = false;

jest.mock("expo-router", () => ({useIsFocused: () => true}));

jest.mock("@/hooks/useDesktopLayout", () => ({
    __esModule: true,
    default: () => ({isLargeScreen: mockIsLargeScreen, contentWidth: 400}),
}));

let capturedPaginatedProps: Record<string, unknown> | null = null;

jest.mock("@/components/shared/layout/PaginatedPlaysList", () => {
    const {createElement} = require("react");
    return {
        __esModule: true,
        default: (props: Record<string, unknown>) => {
            capturedPaginatedProps = props;
            return createElement("View", {testID: "paginated-list"});
        },
    };
});

describe("PlaysPage", () => {
    beforeEach(() => {
        capturedPaginatedProps = null;
        mockIsLargeScreen = false;
    });

    it("forwards the query object to PaginatedPlaysList", async () => {
        const queryResult = {data: {plays: [{id: 1}, {id: 2}], pages: 3}, isPending: false, isError: false, error: null, refetch: jest.fn()};
        const useQuery = jest.fn(() => queryResult);
        await render(<PlaysPage usePlaysQuery={useQuery as never} renderItem={() => <></>} renderSkeleton={() => <></>}/>);
        expect(capturedPaginatedProps).toBeTruthy();
        expect((capturedPaginatedProps as Record<string, unknown>).query).toBe(queryResult);
        expect((capturedPaginatedProps as Record<string, unknown>).page).toBe(1);
    });

    it("calls usePlaysQuery with page 1 initially", async () => {
        const useQuery = jest.fn(() => ({data: {plays: [], pages: 1}, isPending: false, isError: false, error: null, refetch: jest.fn()}));
        await render(<PlaysPage usePlaysQuery={useQuery as never} renderItem={() => <></>} renderSkeleton={() => <></>}/>);
        expect(useQuery).toHaveBeenCalledWith(1, undefined);
    });

    it("fetches and shows the page the list asks for", async () => {
        const useQuery = jest.fn((page: number) => ({data: {plays: [], pages: 5}, page, isPending: false, isError: false, error: null, refetch: jest.fn()}));
        await render(<PlaysPage usePlaysQuery={useQuery as never} renderItem={() => <></>} renderSkeleton={() => <></>}/>);
        const onPageChange = (capturedPaginatedProps as {onPageChange: (page: number) => void}).onPageChange;
        await act(async () => onPageChange(3));
        expect(useQuery).toHaveBeenLastCalledWith(3, undefined);
        expect((capturedPaginatedProps as Record<string, unknown>).page).toBe(3);
    });

    it("forwards the skeleton renderer to PaginatedPlaysList", async () => {
        const useQuery = jest.fn(() => ({data: undefined, isPending: true, isError: false, error: null, refetch: jest.fn()}));
        const renderSkeleton = () => <></>;
        await render(<PlaysPage usePlaysQuery={useQuery as never} renderItem={() => <></>} renderSkeleton={renderSkeleton}/>);
        expect((capturedPaginatedProps as Record<string, unknown>).renderSkeleton).toBe(renderSkeleton);
    });

    describe("on a large screen", () => {
        const TOTAL_PLAYS = 155;
        const usePlays = jest.fn((_page: number, perPage = 10) => ({
            data: {plays: [], pages: Math.ceil(TOTAL_PLAYS / perPage)},
            isPending: false, isError: false, error: null, refetch: jest.fn(),
        }));
        const resize = (width: number, height: number) =>
            fireEvent(screen.getByTestId("plays-area"), "layout", {nativeEvent: {layout: {x: 0, y: 0, width, height}}});
        const goToPage = (page: number) =>
            act(async () => (capturedPaginatedProps as {onPageChange: (page: number) => void}).onPageChange(page));

        beforeEach(() => {
            mockIsLargeScreen = true;
            usePlays.mockClear();
            jest.useFakeTimers();
            jest.replaceProperty(Platform, "OS", "web");
        });

        afterEach(() => {
            jest.useRealTimers();
            jest.restoreAllMocks();
        });

        it("waits for the window size, then requests exactly the plays that fit", async () => {
            await render(<PlaysPage usePlaysQuery={usePlays as never} renderItem={() => <></>} renderSkeleton={() => <></>}/>);
            expect(usePlays).not.toHaveBeenCalled();
            await resize(1200, 700);
            expect(usePlays.mock.calls.every(([page, perPage]) => page === 1 && perPage === 21)).toBe(true);
            expect(usePlays).toHaveBeenCalled();
        });

        it("requests once the resize settles and stays near the same plays", async () => {
            await render(<PlaysPage usePlaysQuery={usePlays as never} renderItem={() => <></>} renderSkeleton={() => <></>}/>);
            await resize(1200, 700);
            await goToPage(3);
            usePlays.mockClear();
            await resize(800, 500);
            await resize(800, 400);
            expect(usePlays).not.toHaveBeenCalled();
            await act(async () => jest.advanceTimersByTime(300));
            expect(usePlays).toHaveBeenLastCalledWith(6, 8);
            expect(usePlays.mock.calls.every(([, perPage]) => perPage === 8)).toBe(true);
        });

        it("does not size the page from a narrow layout's measurements", async () => {
            mockIsLargeScreen = false;
            const page = <PlaysPage usePlaysQuery={usePlays as never} renderItem={() => <></>} renderSkeleton={() => <></>}/>;
            const {rerender} = await render(page);
            await resize(400, 600);
            mockIsLargeScreen = true;
            await rerender(<PlaysPage usePlaysQuery={usePlays as never} renderItem={() => <></>} renderSkeleton={() => <></>}/>);
            await resize(1200, 700);
            await act(async () => jest.advanceTimersByTime(300));
            expect([...new Set(usePlays.mock.calls.map(([, perPage]) => perPage))]).toEqual([undefined, 21]);
        });

        it("keeps its size while the tab is hidden", async () => {
            await render(<PlaysPage usePlaysQuery={usePlays as never} renderItem={() => <></>} renderSkeleton={() => <></>}/>);
            await resize(1200, 700);
            await resize(0, 0);
            await act(async () => jest.advanceTimersByTime(300));
            expect(usePlays).toHaveBeenLastCalledWith(1, 21);
        });

        it("falls back to the last page when the requested one no longer exists", async () => {
            await render(<PlaysPage usePlaysQuery={usePlays as never} renderItem={() => <></>} renderSkeleton={() => <></>}/>);
            await resize(1200, 700);
            await goToPage(40);
            expect(usePlays).toHaveBeenLastCalledWith(8, 21);
        });
    });
});
