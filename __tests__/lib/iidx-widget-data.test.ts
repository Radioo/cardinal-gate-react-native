import {ENVIRONMENTS} from "@/constants/environments";
import {IidxClearType} from "@/enums/iidx-clear-type";
import {IidxDifficulty} from "@/enums/iidx-difficulty";
import {buildIidxWidgetProps, getAccountOptions, IIDX_WIDGET_PLAY_COUNT} from "@/lib/iidx-widget-data";
import {IidxPlay} from "@/types/iidx-play";
import {Profile} from "@/types/profile";

const dev: Profile = {id: "dev_1", environmentId: "dev", accountId: 1, username: "rin"};
const ganymede: Profile = {id: "ganymede_2", environmentId: "ganymede", accountId: 2, username: "kaz"};

function play(overrides: Partial<IidxPlay> = {}): IidxPlay {
    return {
        id: 1,
        title: "Tidal",
        artist: "Rin",
        difficulty: IidxDifficulty.SPA,
        level: 9,
        clear_type: IidxClearType.HARD_CLEAR,
        dead: false,
        ex_score: 2342,
        perfect_count: 1,
        great_count: 1,
        grade: "AAA",
        percentage: 94.1,
        miss_count: null,
        has_score_card: false,
        recordedAt: "2026-12-01T20:00:00Z",
        ...overrides,
    };
}

function containsNullish(value: unknown): boolean {
    if (value === null || value === undefined) return true;
    return typeof value === "object" && Object.values(value).some(containsNullish);
}

describe("buildIidxWidgetProps", () => {
    it("keeps each account's plays apart", () => {
        const props = buildIidxWidgetProps([dev, ganymede], dev.id, undefined, {
            dev_1: {status: "ready", plays: [play({title: "From Dev"})]},
            ganymede_2: {status: "ready", plays: [play({title: "From Ganymede"})]},
        });

        expect(props.activeAccountId).toBe("dev_1");
        expect(props.accounts.dev_1).toMatchObject({label: "IIDX plays", status: "ready", plays: [{title: "From Dev"}]});
        expect(props.accounts.ganymede_2).toMatchObject({plays: [{title: "From Ganymede"}]});
    });

    it("formats the values shown in the widget", () => {
        const props = buildIidxWidgetProps([dev], dev.id, undefined, {dev_1: {status: "ready", plays: [play()]}});

        expect(props.accounts.dev_1.plays[0]).toMatchObject({
            level: "09",
            score: "2,342",
            clearCode: "HC",
            clearName: "HARD CLEAR",
            recordedAt: Date.UTC(2026, 11, 1, 20),
        });
    });

    it("never contains null or undefined, which iOS storage rejects", () => {
        const unusual = play({recordedAt: "not a date", clear_type: "SOMETHING NEW" as IidxClearType, grade: null as unknown as string});
        const props = buildIidxWidgetProps([dev, ganymede], null, undefined, {dev_1: {status: "ready", plays: [unusual]}});

        expect(containsNullish(props)).toBe(false);
    });

    it("limits the number of plays when the API ignores per_page", () => {
        const plays = Array.from({length: 30}, (_, id) => play({id}));
        const props = buildIidxWidgetProps([dev], dev.id, undefined, {dev_1: {status: "ready", plays}});

        expect(props.accounts.dev_1.plays).toHaveLength(IIDX_WIDGET_PLAY_COUNT);
    });

    it("keeps the previous plays when loading failed", () => {
        const previous = buildIidxWidgetProps([dev], dev.id, undefined, {dev_1: {status: "ready", plays: [play()]}});

        expect(buildIidxWidgetProps([dev], dev.id, previous, {dev_1: undefined}).accounts.dev_1).toEqual(previous.accounts.dev_1);
    });

    it("drops plays of removed accounts and expired logins", () => {
        const previous = buildIidxWidgetProps([dev, ganymede], dev.id, undefined, {
            dev_1: {status: "ready", plays: [play()]},
            ganymede_2: {status: "ready", plays: [play()]},
        });
        const props = buildIidxWidgetProps([ganymede], null, previous, {ganymede_2: {status: "expired"}});

        expect(props).toEqual({activeAccountId: "", accounts: {ganymede_2: {label: "IIDX plays", djName: "", status: "expired", plays: []}}});
    });

    it("labels accounts by DJ name and keeps it when a refresh fails", () => {
        const loaded = buildIidxWidgetProps([dev, ganymede], dev.id, undefined, {
            dev_1: {status: "ready", plays: [], djName: "RIN"},
            ganymede_2: {status: "ready", plays: [], djName: "KAZ"},
        });
        const afterFailedRefresh = buildIidxWidgetProps([dev, ganymede], dev.id, loaded);
        const afterExpiry = buildIidxWidgetProps([dev, ganymede], dev.id, loaded, {dev_1: {status: "expired"}});

        for (const {accounts} of [loaded, afterFailedRefresh, afterExpiry]) {
            expect(Object.values(accounts).map(({label}) => label)).toEqual(["RIN", "KAZ"]);
        }
    });

    it("replaces a server name saved by an older version", () => {
        const saved = buildIidxWidgetProps([ganymede], null, undefined);
        saved.accounts.ganymede_2.label = "Ganymede";

        expect(buildIidxWidgetProps([ganymede], null, saved).accounts.ganymede_2.label).toBe("IIDX plays");
    });
});

describe("getAccountOptions", () => {
    const second: Profile = {...dev, id: "dev_3", accountId: 3};

    it("offers the active account first, then every account by DJ name", () => {
        const props = buildIidxWidgetProps([dev, ganymede, second], dev.id, undefined, {
            dev_1: {status: "ready", plays: [], djName: "RIN"},
            ganymede_2: {status: "ready", plays: [], djName: "RIN"},
            dev_3: {status: "ready", plays: [], djName: "ECHO"},
        });

        expect(getAccountOptions(props)).toEqual([
            {name: "Active account", value: "Active"},
            {name: "RIN", value: "dev_1"},
            {name: "RIN (2)", value: "ganymede_2"},
            {name: "ECHO", value: "dev_3"},
        ]);
    });

    it("stays neutral when no DJ name is known", () => {
        const names = getAccountOptions(buildIidxWidgetProps([dev, ganymede], dev.id, undefined)).map(({name}) => name);
        expect(names).toEqual(["Active account", "IIDX account", "IIDX account (2)"]);
    });
});

describe("privacy", () => {
    it.each(ENVIRONMENTS)("never shows the username or the $name server", ({id, name}) => {
        const profile: Profile = {id: `${id}_1`, environmentId: id, accountId: 1, username: "secret"};
        const loading = buildIidxWidgetProps([profile], profile.id, undefined);
        const ready = buildIidxWidgetProps([profile], profile.id, undefined, {[profile.id]: {status: "ready", plays: [play()]}});
        const expired = buildIidxWidgetProps([profile], profile.id, undefined, {[profile.id]: {status: "expired"}});

        for (const props of [loading, ready, expired]) {
            const visible = JSON.stringify([Object.values(props.accounts), getAccountOptions(props).map((option) => option.name)]);
            expect(visible).not.toContain("secret");
            expect(visible.toLowerCase()).not.toContain(name.toLowerCase());
        }
    });
});
