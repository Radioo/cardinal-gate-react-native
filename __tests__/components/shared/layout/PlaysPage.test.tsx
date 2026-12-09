import React from "react";
import {act, render} from "@testing-library/react-native";

import PlaysPage from "@/components/shared/layout/PlaysPage";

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
        expect(useQuery).toHaveBeenCalledWith(1);
    });

    it("fetches and shows the page the list asks for", async () => {
        const useQuery = jest.fn((page: number) => ({data: {plays: [], pages: 5}, page, isPending: false, isError: false, error: null, refetch: jest.fn()}));
        await render(<PlaysPage usePlaysQuery={useQuery as never} renderItem={() => <></>} renderSkeleton={() => <></>}/>);
        const onPageChange = (capturedPaginatedProps as {onPageChange: (page: number) => void}).onPageChange;
        await act(async () => onPageChange(3));
        expect(useQuery).toHaveBeenLastCalledWith(3);
        expect((capturedPaginatedProps as Record<string, unknown>).page).toBe(3);
    });

    it("forwards the skeleton renderer to PaginatedPlaysList", async () => {
        const useQuery = jest.fn(() => ({data: undefined, isPending: true, isError: false, error: null, refetch: jest.fn()}));
        const renderSkeleton = () => <></>;
        await render(<PlaysPage usePlaysQuery={useQuery as never} renderItem={() => <></>} renderSkeleton={renderSkeleton}/>);
        expect((capturedPaginatedProps as Record<string, unknown>).renderSkeleton).toBe(renderSkeleton);
    });
});
