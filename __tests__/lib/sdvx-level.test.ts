import {formatSdvxLevel} from "@/lib/sdvx-level";

describe("formatSdvxLevel", () => {
    it.each([
        [17, "17"],
        [5, "5"],
        [20, "20"],
    ])("leaves the two-digit level %i as %s", (level, expected) => {
        expect(formatSdvxLevel(level)).toBe(expected);
    });

    it.each([
        [182, "18.2"],
        [175, "17.5"],
        [189, "18.9"],
        [101, "10.1"],
    ])("reads the three-digit level %i as %s", (level, expected) => {
        expect(formatSdvxLevel(level)).toBe(expected);
    });

    it.each([
        [170, "17"],
        [200, "20"],
        [100, "10"],
    ])("drops a zero decimal from %i", (level, expected) => {
        expect(formatSdvxLevel(level)).toBe(expected);
    });
});
