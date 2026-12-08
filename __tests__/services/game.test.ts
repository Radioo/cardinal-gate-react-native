import {formatArcadeId, formatGdHundredthsValue, formatPlayTimeHours} from "@/services/game";

describe("formatArcadeId", () => {
    it("formats an 8-digit id with a dash in the middle", () => {
        expect(formatArcadeId(12345678)).toBe("1234-5678");
    });

    it("formats an id with leading digits correctly", () => {
        expect(formatArcadeId(10000001)).toBe("1000-0001");
    });
});

describe("formatGdHundredthsValue", () => {
    it("formats a normal value with two decimal places", () => {
        expect(formatGdHundredthsValue(15000)).toBe("150.00");
    });

    it("formats zero as 0.00", () => {
        expect(formatGdHundredthsValue(0)).toBe("0.00");
    });

    it("returns ??? for undefined", () => {
        expect(formatGdHundredthsValue(undefined)).toBe("???");
    });

    it("returns ??? for negative values", () => {
        expect(formatGdHundredthsValue(-1)).toBe("???");
    });

    it("formats small values correctly", () => {
        expect(formatGdHundredthsValue(1)).toBe("0.01");
    });
});

describe("formatPlayTimeHours", () => {
    it("calculates hours from play counts", () => {
        expect(formatPlayTimeHours([{count: 30}])).toBe("1");
    });

    it("returns 0 for empty array", () => {
        expect(formatPlayTimeHours([])).toBe("0");
    });

    it("sums multiple games", () => {
        expect(formatPlayTimeHours([{count: 30}, {count: 60}])).toBe("3");
    });

    it("formats fractional hours with one decimal", () => {
        expect(formatPlayTimeHours([{count: 10}])).toBe("0.3");
    });
});
