const COUNT_LOCALE = "en-US";

export function formatCount(count: number): string {
    return count.toLocaleString(COUNT_LOCALE);
}
