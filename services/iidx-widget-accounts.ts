import {AccountResult, IIDX_WIDGET_PLAY_COUNT, sharesServer} from "@/lib/iidx-widget-data";
import {IidxPlaysWireResponse, parseIidxPlays} from "@/lib/iidx-plays-wire";
import {fetchApiAsProfile, SessionExpiredError} from "@/services/api";
import {IidxProfileResponse} from "@/types/iidx-profile-response";
import {Profile} from "@/types/profile";

async function loadDjName(profile: Profile): Promise<string | undefined> {
    try {
        return (await fetchApiAsProfile<IidxProfileResponse>(profile, "/api2/iidx/profile")).dj_name;
    } catch {
        return undefined;
    }
}

async function loadAccount(profile: Profile, needsDjName: boolean, playCount: number): Promise<AccountResult | undefined> {
    try {
        const [wire, djName] = await Promise.all([
            fetchApiAsProfile<IidxPlaysWireResponse>(profile, `/api2/iidx/plays/1?per_page=${playCount}`),
            needsDjName ? loadDjName(profile) : undefined,
        ]);
        return {status: "ready", plays: parseIidxPlays(wire).plays, djName};
    } catch (error) {
        return error instanceof SessionExpiredError ? {status: "expired"} : undefined;
    }
}

export async function loadIidxWidgetAccounts(
    profiles: Profile[],
    playCount: number = IIDX_WIDGET_PLAY_COUNT,
): Promise<Record<string, AccountResult | undefined>> {
    const loaded = await Promise.all(
        profiles.map(async (profile) => [profile.id, await loadAccount(profile, sharesServer(profile, profiles), playCount)] as const),
    );
    return Object.fromEntries(loaded);
}
