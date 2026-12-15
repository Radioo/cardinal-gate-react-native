import {getEnvironment} from "@/constants/environments";
import {IIDX_CLEAR_TYPE_DATA, IIDX_DIFFICULTY_COLORS, UNKNOWN_IIDX_COLOR} from "@/constants/iidx-colors";
import {IidxClearType} from "@/enums/iidx-clear-type";
import {mixHex} from "@/lib/color-utils";
import {formatCount} from "@/lib/format-count";
import {IidxPlay} from "@/types/iidx-play";
import {IidxWidgetAccount, IidxWidgetPlay, IidxWidgetProps, ThemedWidgetTint} from "@/types/iidx-widget";
import {Profile} from "@/types/profile";

export const IIDX_WIDGET_PLAY_COUNT = 11;
export const ACTIVE_ACCOUNT_OPTION = {name: "Active account", value: "Active"};

const BACKGROUND_ALPHA = "2e";
const BORDER_ALPHA = "73";

const FULL_COMBO_TINT: ThemedWidgetTint = {
    light: {text: "#274dc1", background: "#dce5ff", border: "#7a96e8"},
    dark: {text: "#b7c8ff", background: "#1d2548", border: "#7faaff"},
};

function tint(color: string): ThemedWidgetTint {
    const fill = {background: `${color}${BACKGROUND_ALPHA}`, border: `${color}${BORDER_ALPHA}`};
    return {
        light: {...fill, text: mixHex(color, "#000000", 0.52)},
        dark: {...fill, text: mixHex(color, "#ffffff", 0.55)},
    };
}

function toWidgetPlay(play: IidxPlay): IidxWidgetPlay {
    const clear = IIDX_CLEAR_TYPE_DATA[play.clear_type] ?? {text: "", code: "", color: UNKNOWN_IIDX_COLOR};
    const recordedAt = Date.parse(play.recordedAt);

    return {
        id: play.id,
        title: play.title,
        difficulty: play.difficulty,
        level: String(play.level).padStart(2, "0"),
        difficultyTint: tint(IIDX_DIFFICULTY_COLORS[play.difficulty] ?? UNKNOWN_IIDX_COLOR),
        clearCode: clear.code,
        clearName: clear.text,
        clearTint: play.clear_type === IidxClearType.FULL_COMBO ? FULL_COMBO_TINT : tint(clear.color),
        grade: play.grade ?? "",
        score: formatCount(play.ex_score),
        recordedAt: Number.isNaN(recordedAt) ? 0 : recordedAt,
    };
}

function getServerName(profile: Profile): string {
    return getEnvironment(profile.environmentId)?.name ?? profile.environmentId;
}

export function sharesServer(profile: Profile, profiles: Profile[]): boolean {
    return profiles.some((other) => other.id !== profile.id && other.environmentId === profile.environmentId);
}

function getAccountLabel(profile: Profile, profiles: Profile[], djName: string): string {
    return sharesServer(profile, profiles) && djName !== "" ? `DJ ${djName}` : getServerName(profile);
}

export function getAccountOptions(profiles: Profile[]) {
    return [
        ACTIVE_ACCOUNT_OPTION,
        ...profiles.map((profile) => ({name: `${profile.username}, ${getServerName(profile)}`, value: profile.id})),
    ];
}

export type AccountResult = {status: "ready"; plays: IidxPlay[]; djName?: string} | {status: "expired"};

export function buildIidxWidgetProps(
    profiles: Profile[],
    activeProfileId: string | null,
    previous: IidxWidgetProps | undefined,
    results: Record<string, AccountResult | undefined> = {},
    playCount: number = IIDX_WIDGET_PLAY_COUNT,
): IidxWidgetProps {
    const accounts: Record<string, IidxWidgetAccount> = {};

    for (const profile of profiles) {
        const result = results[profile.id];
        const kept = previous?.accounts[profile.id];
        const loadedDjName = result?.status === "ready" ? result.djName : undefined;
        const djName = loadedDjName ?? kept?.djName ?? "";
        const identity = {label: getAccountLabel(profile, profiles, djName), djName};

        if (result?.status === "ready") {
            accounts[profile.id] = {...identity, status: "ready", plays: result.plays.slice(0, playCount).map(toWidgetPlay)};
        } else if (result?.status === "expired") {
            accounts[profile.id] = {...identity, status: "expired", plays: []};
        } else {
            accounts[profile.id] = {...identity, status: kept?.status ?? "loading", plays: kept?.plays ?? []};
        }
    }

    return {activeAccountId: activeProfileId ?? "", accounts};
}
