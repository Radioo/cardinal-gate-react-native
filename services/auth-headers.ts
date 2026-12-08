import {getActiveProfile, getProfileToken} from "@/services/profiles";

export const AUTH_HEADER_NAME = "CG-Token";

export async function buildAuthHeaders(profileId: string | null = getActiveProfile()?.id ?? null): Promise<Record<string, string>> {
    if (profileId === null) return {};
    const token = await getProfileToken(profileId);
    if (token === null) return {};
    return {[AUTH_HEADER_NAME]: token};
}

export async function buildAuthRequestInit(init?: RequestInit, profileId?: string | null): Promise<RequestInit> {
    const authHeaders = await buildAuthHeaders(profileId);

    return {
        ...init,
        headers: {
            ...init?.headers,
            ...authHeaders,
        },
    };
}
