import React from "react";
import {AppState} from "react-native";
import {act, render} from "@testing-library/react-native";
import useIidxWidgetSync from "@/hooks/useIidxWidgetSync";
import {useProfileStore} from "@/store/profiles";

const mockPublish = jest.fn(async () => undefined);
const mockRefresh = jest.fn(async () => undefined);

jest.mock("@/services/iidx-widget", () => ({
    publishIidxWidget: () => mockPublish(),
    refreshIidxWidget: () => mockRefresh(),
    scheduleIidxWidgetRefresh: async () => undefined,
}));

function Sync({isReady}: {isReady: boolean}) {
    useIidxWidgetSync(isReady);
    return null;
}

let changeAppState: (state: "active" | "background") => void;

beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    jest.spyOn(AppState, "addEventListener").mockImplementation((_event, listener) => {
        changeAppState = listener as typeof changeAppState;
        return {remove: jest.fn()} as never;
    });
});

afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
});

it("waits until the saved accounts are loaded", async () => {
    await render(React.createElement(Sync, {isReady: false}));
    expect(mockRefresh).not.toHaveBeenCalled();
});

it("updates the widget at once when accounts change and loads plays once", async () => {
    await render(React.createElement(Sync, {isReady: true}));
    mockPublish.mockClear();
    mockRefresh.mockClear();

    await act(async () => {
        useProfileStore.getState().upsertProfile({id: "dev_1", environmentId: "dev", accountId: 1, username: "rin"});
        useProfileStore.getState().setActiveProfile("dev_1");
    });
    expect(mockPublish).toHaveBeenCalledTimes(2);
    expect(mockRefresh).not.toHaveBeenCalled();

    await act(async () => jest.advanceTimersByTime(300));
    expect(mockRefresh).toHaveBeenCalledTimes(1);
});

it("refreshes on return to the app, at most once a minute", async () => {
    await render(React.createElement(Sync, {isReady: true}));
    mockRefresh.mockClear();

    changeAppState("active");
    expect(mockRefresh).not.toHaveBeenCalled();

    jest.advanceTimersByTime(60_000);
    changeAppState("background");
    changeAppState("active");
    expect(mockRefresh).toHaveBeenCalledTimes(1);
});
