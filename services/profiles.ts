import {QueryClient} from "@tanstack/react-query";
import {getProfileHydrationError, useProfileStore} from "@/store/profiles";
import {Profile} from "@/types/profile";
import {EnvironmentId, getApiUrl, getEnvironment} from "@/constants/environments";
import {clearSecureValue, getSecureValue, makeReadableWhileLocked, saveSecureValue} from "@/services/secure-storage";
import {SecureValue} from "@/enums/secure-value";
import {queryClient as defaultQueryClient} from "@/services/query-client";

function tokenKey(profileId: string): string {
    return `${SecureValue.PROFILE_TOKEN_PREFIX}${profileId}`;
}

function isUsable(profile: Profile): boolean {
    return getEnvironment(profile.environmentId) !== undefined;
}

export function getProfiles(): Profile[] {
    return useProfileStore.getState().profiles.filter(isUsable);
}

export function getActiveProfile(): Profile | null {
    const {profiles, activeProfileId} = useProfileStore.getState();
    const profile = profiles.find((p) => p.id === activeProfileId);
    return profile && isUsable(profile) ? profile : null;
}

export function getProfileApiUrl(profile: Profile): string | null {
    const environment = getEnvironment(profile.environmentId);
    return environment ? getApiUrl(environment) : null;
}

export function getActiveApiUrl(): string | null {
    const profile = getActiveProfile();
    return profile ? getProfileApiUrl(profile) : null;
}

export function requireActiveApiUrl(): string {
    const url = getActiveApiUrl();
    if (!url) throw new Error("No active profile. Sign in to an account first.");
    return url;
}

export async function getProfileToken(profileId: string): Promise<string | null> {
    return await getSecureValue(tokenKey(profileId));
}

type NewProfile = {
    environmentId: EnvironmentId;
    accountId: number;
    username: string;
    token: string;
};

export async function addProfile(
    {environmentId, accountId, username, token}: NewProfile,
    client: QueryClient = defaultQueryClient,
): Promise<Profile> {
    const profile: Profile = {id: `${environmentId}_${accountId}`, environmentId, accountId, username};
    await saveSecureValue(tokenKey(profile.id), token);
    const store = useProfileStore.getState();
    store.upsertProfile(profile);
    store.setActiveProfile(profile.id);
    client.removeQueries();
    return profile;
}

export function switchProfile(profileId: string, client: QueryClient = defaultQueryClient): void {
    useProfileStore.getState().setActiveProfile(profileId);
    client.removeQueries();
}

export async function removeProfile(profileId: string, client: QueryClient = defaultQueryClient): Promise<void> {
    const wasActive = useProfileStore.getState().activeProfileId === profileId;
    await clearSecureValue(tokenKey(profileId));
    useProfileStore.getState().removeProfile(profileId);
    if (wasActive) client.removeQueries();
}

export function syncProfileUsername(profileId: string, username: string): void {
    const profile = useProfileStore.getState().profiles.find((p) => p.id === profileId);
    if (profile && profile.username !== username) {
        useProfileStore.getState().setUsername(profileId, username);
    }
}

async function hydrate(): Promise<void> {
    if (useProfileStore.persist.hasHydrated()) return;
    await useProfileStore.persist.rehydrate();
    if (!useProfileStore.persist.hasHydrated()) {
        const error = getProfileHydrationError();
        throw error instanceof Error ? error : new Error("Could not load saved accounts");
    }
}

async function migrateLegacyToken(): Promise<void> {
    const legacyToken = await getSecureValue(SecureValue.LEGACY_TOKEN);
    if (legacyToken === null) return;

    const store = useProfileStore.getState();
    if (store.profiles.length === 0) {
        const profile: Profile = {id: "dev_legacy", environmentId: "dev", accountId: 0, username: "Dev account"};
        await saveSecureValue(tokenKey(profile.id), legacyToken);
        store.upsertProfile(profile);
        store.setActiveProfile(profile.id);
    }
    await clearSecureValue(SecureValue.LEGACY_TOKEN);
}

async function makeSavedTokensReadableWhileLocked(): Promise<void> {
    const {profiles} = useProfileStore.getState();
    await Promise.allSettled(profiles.map((profile) => makeReadableWhileLocked(tokenKey(profile.id))));
}

let initPromise: Promise<void> | null = null;

export function initProfiles(): Promise<void> {
    initPromise ??= hydrate().then(migrateLegacyToken).then(makeSavedTokensReadableWhileLocked).catch((error) => {
        initPromise = null;
        throw error;
    });
    return initPromise;
}

export function resetProfilesInitForTests(): void {
    initPromise = null;
}
