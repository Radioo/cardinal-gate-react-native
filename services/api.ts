import {buildAuthRequestInit} from "@/services/auth-headers";
import {getActiveProfile, removeProfile, requireActiveApiUrl} from "@/services/profiles";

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

async function baseFetch(
    endpoint: string,
    init?: RequestInit,
    options: FetchApiOptions = {},
): Promise<Response> {
    const profileId = getActiveProfile()?.id ?? null;
    const requestInit = options.skipAuth ? (init ?? {}) : await buildAuthRequestInit(init, profileId);
    const url = options.skipRootUrl ? endpoint : `${requireActiveApiUrl()}${endpoint}`;

    const response = await fetch(url, requestInit);

    if (response.status === 401 && !options.skipAuth) {
        if (profileId !== null) await removeProfile(profileId);
        _onUnauthorized?.();
        throw new SessionExpiredError();
    }

    if (!response.ok) {
        const contentType = response.headers.get("content-type") ?? "";
        let message = `Failed to fetch ${endpoint}`;
        if (contentType.startsWith("application/json")) {
            const json = await response.json();
            if (typeof json.error === "string") message = json.error;
        }
        throw new ApiError(message, response.status);
    }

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
