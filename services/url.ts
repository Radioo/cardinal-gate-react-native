import {getActiveApiUrl} from "@/services/profiles";

/**
 * Returns true when the URL is relative/path-only or points under the active
 * profile's API root. Use this anywhere auth headers should be attached so
 * credentials never leak to third-party hosts. With no active profile only
 * relative URLs match.
 */
export function isApiOrigin(url: string): boolean {
    if (url.startsWith("/")) return true;
    const apiUrl = getActiveApiUrl();
    if (!apiUrl) return false;
    return url === apiUrl || url.startsWith(`${apiUrl}/`);
}
