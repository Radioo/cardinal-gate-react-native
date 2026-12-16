import {SessionExpiredError} from "@/services/api";
import {publishIidxWidget, refreshIidxWidget} from "@/services/iidx-widget";
import {useProfileStore} from "@/store/profiles";
import {IidxWidgetProps} from "@/types/iidx-widget";
import {Profile} from "@/types/profile";

const mockUpdateTimeline = jest.fn();
const mockSetOptions = jest.fn();
const mockFetchAsProfile = jest.fn();

jest.mock("@/widgets/IidxPlaysWidget", () => ({
    __esModule: true,
    default: {
        getTimeline: async () => [],
        updateTimeline: (...args: unknown[]) => mockUpdateTimeline(...args),
        setConfigurationParameterEnum: (...args: unknown[]) => mockSetOptions(...args),
    },
}));
jest.mock("expo-task-manager", () => ({defineTask: jest.fn()}));
jest.mock("expo-background-task", () => ({}));
jest.mock("@/services/api", () => ({
    SessionExpiredError: class extends Error {},
    fetchApiAsProfile: (...args: unknown[]) => mockFetchAsProfile(...args),
}));

const dev: Profile = {id: "dev_1", environmentId: "dev", accountId: 1, username: "rin"};
const ganymede: Profile = {id: "ganymede_2", environmentId: "ganymede", accountId: 2, username: "kaz"};

function wirePlay(name: string) {
    return {id: 1, name, dts: "2026-12-01T20:00:00Z", difficulty: "SPA", level: 12, clear_type: "CLEAR", ex_score: 1000, grade: "A"};
}

function lastProps(): IidxWidgetProps {
    return mockUpdateTimeline.mock.lastCall[0][0].props;
}

beforeEach(() => {
    jest.clearAllMocks();
    mockFetchAsProfile.mockImplementation(async (profile: Profile) => ({pages: 1, plays: [wirePlay(`Play from ${profile.id}`)]}));
    useProfileStore.setState({profiles: [dev, ganymede], activeProfileId: dev.id});
});

it("loads the latest plays once for every account", async () => {
    await refreshIidxWidget();

    expect(mockFetchAsProfile.mock.calls).toEqual([
        [dev, "/api2/iidx/plays/1?per_page=11"],
        [dev, "/api2/iidx/profile"],
        [ganymede, "/api2/iidx/plays/1?per_page=11"],
        [ganymede, "/api2/iidx/profile"],
    ]);
    expect(lastProps().accounts.ganymede_2.plays[0].title).toBe("Play from ganymede_2");
});

it("names accounts by DJ name, and keeps the plays if loading it fails", async () => {
    mockFetchAsProfile.mockImplementation(async (profile: Profile, endpoint: string) => {
        if (endpoint !== "/api2/iidx/profile") return {pages: 1, plays: [wirePlay("Play")]};
        if (profile.id === ganymede.id) throw new Error("No IIDX profile");
        return {dj_name: "RIN"};
    });
    await refreshIidxWidget();

    expect(lastProps().accounts.dev_1).toMatchObject({label: "RIN", status: "ready"});
    expect(lastProps().accounts.ganymede_2).toMatchObject({label: "IIDX plays", status: "ready", plays: [{title: "Play"}]});
    expect(mockSetOptions).toHaveBeenLastCalledWith("account", [
        {name: "Active account", value: "Active"},
        {name: "RIN", value: "dev_1"},
        {name: "IIDX account", value: "ganymede_2"},
    ]);
});

it("only affects the account whose login expired", async () => {
    mockFetchAsProfile.mockImplementation(async (profile: Profile) => {
        if (profile.id === ganymede.id) throw new SessionExpiredError();
        return {pages: 1, plays: [wirePlay("Still here")]};
    });
    await refreshIidxWidget();

    expect(lastProps().accounts.dev_1.plays[0].title).toBe("Still here");
    expect(lastProps().accounts.ganymede_2).toMatchObject({status: "expired", plays: []});
    expect(useProfileStore.getState().profiles).toEqual([dev, ganymede]);
});

it("removes a signed-out account without waiting for the network", async () => {
    await refreshIidxWidget();
    mockFetchAsProfile.mockClear();
    useProfileStore.setState({profiles: [ganymede], activeProfileId: null});
    await publishIidxWidget();

    expect(Object.keys(lastProps().accounts)).toEqual(["ganymede_2"]);
    expect(lastProps().activeAccountId).toBe("");
    expect(mockFetchAsProfile).not.toHaveBeenCalled();
});

it("ignores results of an older refresh", async () => {
    let finishOld: (value: unknown) => void = () => undefined;
    useProfileStore.setState({profiles: [dev], activeProfileId: dev.id});
    mockFetchAsProfile.mockImplementationOnce(() => new Promise((resolve) => { finishOld = resolve; }));
    const old = refreshIidxWidget();
    await Promise.resolve();
    await Promise.resolve();
    mockFetchAsProfile.mockResolvedValueOnce({pages: 1, plays: [wirePlay("New")]});
    await refreshIidxWidget();
    finishOld({pages: 1, plays: [wirePlay("Old")]});
    await old;

    expect(lastProps().accounts.dev_1.plays[0].title).toBe("New");
});

it("schedules a second entry at midnight so times turn into dates", async () => {
    await publishIidxWidget();
    const [now, midnight] = mockUpdateTimeline.mock.lastCall[0];

    expect(midnight.date.getTime()).toBeGreaterThan(now.date.getTime());
    expect([midnight.date.getHours(), midnight.date.getMinutes()]).toEqual([0, 0]);
    expect(midnight.props).toBe(now.props);
});
