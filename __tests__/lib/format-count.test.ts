import {formatCount} from "@/lib/format-count";

describe("formatCount", () => {
    it("separates thousands with commas", () => {
        expect(formatCount(2456789)).toBe("2,456,789");
    });

    it("leaves small counts untouched", () => {
        expect(formatCount(876)).toBe("876");
    });

    it("ignores the device region", () => {
        const original = Number.prototype.toLocaleString;
        const spy = jest.spyOn(Number.prototype, "toLocaleString").mockImplementation(function (this: number, locales, options) {
            return original.call(this, locales ?? "de-DE", options);
        });
        expect(formatCount(98765)).toBe("98,765");
        spy.mockRestore();
    });
});
