import {AUTH_HEADER_NAME, buildAuthRequestInit} from "@/services/auth-headers";
import {getActiveProfile, getProfileApiUrl, getProfileToken, removeProfile, requireActiveApiUrl} from "@/services/profiles";
import {untilResponsesAllowed} from "@/lib/response-hold";
import {Profile} from "@/types/profile";

type FetchApiOptions = {
    skipRootUrl?: boolean;
    skipAuth?: boolean;
};

export class SessionExpiredError extends Error {
    constructor() {
        super("Session expired");
        this.name = "SessionExpiredError";
    }
}

export class ApiError extends Error {
    readonly status: number;
    constructor(message: string, status: number) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

let _onUnauthorized: (() => void) | null = null;

export function registerUnauthorizedHandler(handler: () => void) {
    _onUnauthorized = handler;
}

async function assertOk(response: Response, endpoint: string): Promise<void> {
    if (!response.ok) {
        const contentType = response.headers.get("content-type") ?? "";
        let message = `Failed to fetch ${endpoint}`;
        if (contentType.startsWith("application/json")) {
            const json = await response.json();
            if (typeof json.error === "string") message = json.error;
        }
        throw new ApiError(message, response.status);
    }
}

async function baseFetch(
    endpoint: string,
    init?: RequestInit,
    options: FetchApiOptions = {},
): Promise<Response> {
    const profileId = getActiveProfile()?.id ?? null;
    const requestInit = options.skipAuth ? (init ?? {}) : await buildAuthRequestInit(init, profileId);
    const url = options.skipRootUrl ? endpoint : `${requireActiveApiUrl()}${endpoint}`;

    const response = await fetch(url, requestInit);
    await untilResponsesAllowed();

    if (response.status === 401 && !options.skipAuth) {
        if (profileId !== null) await removeProfile(profileId);
        _onUnauthorized?.();
        throw new SessionExpiredError();
    }

    await assertOk(response, endpoint);

    return response;
}

export async function fetchApi<T>(
    endpoint: string,
    init?: RequestInit,
    options: FetchApiOptions = {},
): Promise<T> {
    const response = await baseFetch(endpoint, init, options);
    return await response.json() as T;
}

export async function fetchApiBlob(
    endpoint: string,
    init?: RequestInit,
    options: FetchApiOptions = {},
): Promise<Blob> {
    const response = await baseFetch(endpoint, init, options);
    return await response.blob();
}

export async function fetchApiAsProfile<T>(profile: Profile, endpoint: string): Promise<T> {
    const token = await getProfileToken(profile.id);
    if (token === null) throw new Error(`No saved login for ${profile.id}`);

    const response = await fetch(`${getProfileApiUrl(profile)}${endpoint}`, {headers: {[AUTH_HEADER_NAME]: token}});
    if (response.status === 401) throw new SessionExpiredError();
    await assertOk(response, endpoint);
    return await response.json() as T;
}
