import {buildAuthRequestInit} from "@/services/auth-headers";
import {getActiveProfile, removeProfile, requireActiveApiUrl} from "@/services/profiles";

type FetchApiOptions = {
    skipRootUrl?: boolean;
    skipAuth?: boolean;
};

/**
 * Thrown by fetchApi/fetchApiBlob when the server rejects an authenticated
 * request with 401. The profile that made the request has been removed and
 * any registered unauthorized handler invoked before this is thrown — callers typically don't need to react to it, but `instanceof`
 * checks are supported.
 */
export class SessionExpiredError extends Error {
    constructor() {
        super('Session expired');
        this.name = 'SessionExpiredError';
    }
}

/**
 * Thrown by fetchApi/fetchApiBlob for non-OK responses other than 401. Carries
 * the HTTP status so callers can distinguish 404/500/etc.; `message` is the
 * server's `error` field when present, otherwise a generic 'Failed to fetch'.
 */
export class ApiError extends Error {
    readonly status: number;
    constructor(message: string, status: number) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

let _onUnauthorized: (() => void) | null = null;

/**
 * Register a handler for 401 responses. Called once from the app layout
 * so the service layer never imports a navigation framework directly.
 */
export function registerUnauthorizedHandler(handler: () => void) {
    _onUnauthorized = handler;
}

async function baseFetch(
    endpoint: string,
    init?: RequestInit,
    options: FetchApiOptions = {},
): Promise<Response> {
    // Capture the profile up front: if the user switches profiles while this
    // request is in flight, a 401 must expire the profile that sent it.
    const profileId = getActiveProfile()?.id ?? null;
    const requestInit = options.skipAuth ? (init ?? {}) : await buildAuthRequestInit(init, profileId);
    const url = options.skipRootUrl ? endpoint : `${requireActiveApiUrl()}${endpoint}`;

    const response = await fetch(url, requestInit);

    // A 401 on an unauthenticated request (e.g. a wrong password while adding
    // an account) says nothing about the active session, so it falls through
    // to ApiError below.
    if (response.status === 401 && !options.skipAuth) {
        if (profileId !== null) await removeProfile(profileId);
        _onUnauthorized?.();
        throw new SessionExpiredError();
    }

    if (!response.ok) {
        const contentType = response.headers.get('content-type') ?? '';
        let message = `Failed to fetch ${endpoint}`;
        if (contentType.startsWith('application/json')) {
            const json = await response.json();
            if (typeof json.error === 'string') message = json.error;
        }
        throw new ApiError(message, response.status);
    }

    return response;
}

/**
 * Fetch JSON from the API.
 * @throws {SessionExpiredError} on 401 for an authenticated request — the profile has already been removed.
 * @throws {ApiError} on other non-OK responses — carries the HTTP status code; message is the server's `error` field if present, otherwise a generic message.
 */
export async function fetchApi<T>(
    endpoint: string,
    init?: RequestInit,
    options: FetchApiOptions = {},
): Promise<T> {
    const response = await baseFetch(endpoint, init, options);
    return await response.json() as T;
}

/**
 * Fetch a binary blob from the API.
 * @throws {SessionExpiredError} on 401 for an authenticated request — the profile has already been removed.
 * @throws {ApiError} on other non-OK responses — carries the HTTP status code; message is the server's `error` field if present, otherwise a generic message.
 */
export async function fetchApiBlob(
    endpoint: string,
    init?: RequestInit,
    options: FetchApiOptions = {},
): Promise<Blob> {
    const response = await baseFetch(endpoint, init, options);
    return await response.blob();
}
