import {getActiveApiUrl} from "@/services/profiles";

export function isApiOrigin(url: string): boolean {
    if (url.startsWith("/")) return true;
    const apiUrl = getActiveApiUrl();
    if (!apiUrl) return false;
    return url === apiUrl || url.startsWith(`${apiUrl}/`);
}
