import React from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {WidgetInfo, WidgetTaskHandlerProps} from "react-native-android-widget";
import {SessionExpiredError} from "@/services/api";
import {
    getWidgetAccount,
    getWidgetAccountOptions,
    handleIidxWidgetTask,
    publishIidxWidget,
    refreshIidxWidget,
    saveWidgetAccount,
} from "@/services/iidx-widget.android";
import {useProfileStore} from "@/store/profiles";
import {Profile} from "@/types/profile";

const mockFetchAsProfile = jest.fn();
const mockInitProfiles = jest.fn(async () => undefined);
const mockRequestUpdate = jest.fn(async (_request: unknown) => undefined);

jest.mock("react-native-android-widget", () => ({
    ...jest.requireActual("react-native-android-widget"),
    requestWidgetUpdate: (request: unknown) => mockRequestUpdate(request),
}));
jest.mock("@/services/api", () => ({
    SessionExpiredError: class extends Error {},
    fetchApiAsProfile: (...args: unknown[]) => mockFetchAsProfile(...args),
}));
jest.mock("@/services/profiles", () => ({
    ...jest.requireActual("@/services/profiles"),
    initProfiles: () => mockInitProfiles(),
}));

const dev: Profile = {id: "dev_1", environmentId: "dev", accountId: 1, username: "secret-rin"};
const ganymede: Profile = {id: "ganymede_2", environmentId: "ganymede", accountId: 2, username: "secret-kaz"};

type Themed = {light: React.JSX.Element; dark: React.JSX.Element};

function widgetInfo(widgetId: number, width = 374, height = 204): WidgetInfo {
    return {
        widgetName: "IidxPlays",
        widgetId,
        width,
        height,
        screenInfo: {screenHeightDp: 900, screenWidthDp: 411, density: 2.6, densityDpi: 420, fontScale: 1},
    };
}

const {buildWidgetTree} = jest.requireActual("react-native-android-widget/lib/commonjs/api/build-widget-tree");

function content(element: React.JSX.Element): string {
    return JSON.stringify(buildWidgetTree(element));
}

async function runTask(widgetAction: WidgetTaskHandlerProps["widgetAction"], info: WidgetInfo): Promise<string[]> {
    const renderWidget = jest.fn();
    await handleIidxWidgetTask({widgetAction, widgetInfo: info, renderWidget});
    return renderWidget.mock.calls.map(([themed]: [Themed]) => content(themed.light));
}

function wirePlay(id: number, name: string) {
    return {id, name, dts: "2026-12-01T20:00:00Z", difficulty: "SPA", level: 12, clear_type: "CLEAR", ex_score: 1000, grade: "AAA"};
}

beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
    mockInitProfiles.mockImplementation(async () => undefined);
    mockFetchAsProfile.mockImplementation(async (profile: Profile, endpoint: string) => endpoint === "/api2/iidx/profile" ? {dj_name: `DJ-${profile.accountId}`} : ({
        pages: 1,
        plays: Array.from({length: 11}, (_, index) => wirePlay(index, `${profile.id} song ${index}`)),
    }));
    useProfileStore.setState({profiles: [dev, ganymede], activeProfileId: dev.id});
    await refreshIidxWidget();
    mockFetchAsProfile.mockClear();
});

it("shows each widget its own account and opens that account on tap", async () => {
    await saveWidgetAccount(2, ganymede.id);
    const [active] = await runTask("WIDGET_RESIZED", widgetInfo(1));
    const [chosen] = await runTask("WIDGET_RESIZED", widgetInfo(2));

    expect(active).toContain("dev_1 song 0");
    expect(active).not.toContain("ganymede_2");
    expect(chosen).toContain("ganymede_2 song 0");
    expect(chosen).toContain("myapp://widget/iidx?account=ganymede_2");
});

it.each([[180, 204], [374, 110], [374, 204], [374, 311]])("can be drawn at %ix%i", async (width, height) => {
    const [text] = await runTask("WIDGET_RESIZED", widgetInfo(1, width, height));
    expect(text).toContain("dev_1 song 0");
    expect(text).toContain("1,000");
});

it("shows more plays the taller the widget is", async () => {
    mockFetchAsProfile.mockImplementation(async () => ({
        pages: 1,
        plays: Array.from({length: 25}, (_, index) => wirePlay(index, `song ${index}.`)),
    }));
    await refreshIidxWidget();
    const [short] = await runTask("WIDGET_RESIZED", widgetInfo(1, 374, 204));
    const [tall] = await runTask("WIDGET_RESIZED", widgetInfo(1, 374, 600));

    expect(mockFetchAsProfile).toHaveBeenCalledWith(dev, "/api2/iidx/plays/1?per_page=25");
    expect(short).toContain("song 7.");
    expect(short).not.toContain("song 8.");
    expect(tall).toContain("song 20.");
});

it("shows the DJ name, never the username or the server", async () => {
    const [text] = await runTask("WIDGET_RESIZED", widgetInfo(1));
    expect(text).toContain("DJ-1");
    expect(text).not.toContain("secret");
    expect(text).not.toContain("Dev");
});

it("offers accounts by DJ name, loading the names it does not know yet", async () => {
    expect(await getWidgetAccountOptions()).toEqual([
        {name: "Active account", value: "Active"},
        {name: "DJ-1", value: "dev_1"},
        {name: "DJ-2", value: "ganymede_2"},
    ]);
    expect(mockFetchAsProfile).not.toHaveBeenCalled();

    const added: Profile = {...dev, id: "dev_5", accountId: 5};
    useProfileStore.setState({profiles: [dev, added], activeProfileId: dev.id});
    expect((await getWidgetAccountOptions()).map(({name}) => name)).toEqual(["Active account", "DJ-1", "DJ-5"]);
});

it("redraws a resized widget without loading plays again", async () => {
    const [medium] = await runTask("WIDGET_RESIZED", widgetInfo(1));
    const [small] = await runTask("WIDGET_RESIZED", widgetInfo(1, 180));

    expect(medium).toContain("dev_1 song 5");
    expect(small).not.toContain("dev_1 song 1");
    expect(mockFetchAsProfile).not.toHaveBeenCalled();
});

it("shows saved plays at once, then the new ones", async () => {
    mockFetchAsProfile.mockResolvedValue({pages: 1, plays: [wirePlay(99, "Brand new")]});
    const [saved, loaded] = await runTask("WIDGET_UPDATE", widgetInfo(1));

    expect(saved).toContain("dev_1 song 0");
    expect(loaded).toContain("Brand new");
});

it("loads plays once when several widgets update together", async () => {
    await Promise.all([runTask("WIDGET_UPDATE", widgetInfo(1)), runTask("WIDGET_UPDATE", widgetInfo(2))]);
    expect(mockFetchAsProfile).toHaveBeenCalledTimes(4);
});

it("keeps showing the saved plays while offline", async () => {
    mockFetchAsProfile.mockRejectedValue(new Error("offline"));
    const drawn = await runTask("WIDGET_UPDATE", widgetInfo(1));
    expect(drawn.at(-1)).toContain("dev_1 song 0");
});

it("explains signed-out and expired accounts", async () => {
    mockFetchAsProfile.mockRejectedValue(new SessionExpiredError());
    expect((await runTask("WIDGET_UPDATE", widgetInfo(1))).at(-1)).toContain("Sign in again to see your plays");

    await saveWidgetAccount(2, ganymede.id);
    useProfileStore.setState({profiles: [], activeProfileId: null});
    expect((await runTask("WIDGET_RESIZED", widgetInfo(1)))[0]).toContain("Sign in to see your plays");
    expect((await runTask("WIDGET_RESIZED", widgetInfo(2)))[0]).toContain("Account signed out");
});

it("redraws every widget when accounts change in the app", async () => {
    mockRequestUpdate.mockClear();
    useProfileStore.setState({activeProfileId: ganymede.id});
    await publishIidxWidget();

    const request = mockRequestUpdate.mock.lastCall?.[0] as {widgetName: string; renderWidget: (info: WidgetInfo) => Promise<Themed>};
    expect(request.widgetName).toBe("IidxPlays");
    const themed = await request.renderWidget(widgetInfo(1));
    expect(content(themed.light)).toContain("ganymede_2 song 0");
    expect(content(themed.light)).not.toBe(content(themed.dark));
});

it("forgets the chosen account when the widget is removed", async () => {
    await saveWidgetAccount(2, ganymede.id);
    expect(await runTask("WIDGET_DELETED", widgetInfo(2))).toEqual([]);
    expect(await getWidgetAccount(2)).toBe("Active");
});
