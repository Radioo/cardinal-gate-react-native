import {fitPlays, getPageAfterResize} from "@/lib/plays-per-page";

describe("fitPlays", () => {
    it.each([
        ["a laptop window", {width: 1200, height: 700}, {perPage: 21, topInset: 26}],
        ["a height that fits the rows exactly", {width: 1200, height: 53 + 85 * 7}, {perPage: 21, topInset: 0}],
        ["a height one pixel short of another row", {width: 1200, height: 53 + 85 * 8 - 1}, {perPage: 21, topInset: 42}],
        ["a window too short for a row", {width: 800, height: 60}, {perPage: 2, topInset: 0}],
        ["a window larger than the API allows", {width: 4000, height: 3000}, {perPage: 200, topInset: 623}],
    ])("fills %s", (_case, size, expected) => {
        expect(fitPlays(size)).toEqual(expected);
    });
});

describe("getPageAfterResize", () => {
    it.each([
        [1, 21, 8, 1],
        [3, 21, 8, 6],
        [6, 8, 21, 2],
        [3, undefined, 21, 1],
    ])("moves page %i from %p to %p plays per page onto page %i", (page, from, to, expected) => {
        expect(getPageAfterResize(page, from, to)).toBe(expected);
    });
});
