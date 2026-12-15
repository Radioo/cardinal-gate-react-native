import React from "react";
import {render} from "@testing-library/react-native";

import Plays from "@/app/main/(pages)/sdvx/plays";

let mockUseSdvxPlays: jest.Mock;

jest.mock("expo-router", () => ({useIsFocused: () => true}));

jest.mock("react-native/Libraries/Utilities/useWindowDimensions", () => ({
    __esModule: true,
    default: () => ({width: 402, height: 874, scale: 3, fontScale: 1}),
}));

jest.mock("@/hooks/queries/useSdvxPlays", () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockUseSdvxPlays(...args),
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

jest.mock("@/components/sdvx/SdvxPlayRow", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: (props: Record<string, unknown>) => createElement("View", {testID: "sdvx-play-row", ...props})};
});

describe("SDVX Plays", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        capturedPaginatedProps = null;
    });

    it("forwards the query object to PaginatedPlaysList", async () => {
        const plays = [{id: 1, title: "Track A"}, {id: 2, title: "Track B"}];
        const queryResult = {data: {plays, pages: 5}, isPending: false, isError: false, error: null, refetch: jest.fn()};
        mockUseSdvxPlays = jest.fn(() => queryResult);
        await render(<Plays />);
        const props = capturedPaginatedProps as Record<string, unknown>;
        expect(props.query).toBe(queryResult);
    });

    it("provides a renderItem function that renders SdvxPlayRow", async () => {
        mockUseSdvxPlays = jest.fn(() => ({data: {plays: [], pages: 1}, isPending: false, isError: false, error: null, refetch: jest.fn()}));
        await render(<Plays />);
        const props = capturedPaginatedProps as Record<string, unknown>;
        const renderItem = props.renderItem as (play: unknown) => React.ReactElement;
        const element = renderItem({id: 99, title: "Test Track"});
        expect(element).toBeTruthy();
        expect((element.props as Record<string, unknown>).play).toEqual({id: 99, title: "Test Track"});
    });
});
