import {hexToHsl, hexToHslVar, hexToRgba, lightenToHslVar, darkenToHslVar, buildPrimaryColorVars, buildColorPalette, lightenHex, darkenHex, mixHex, deriveTintPalette} from "@/lib/color-utils";

describe("hexToRgba", () => {
    it("converts hex to rgba with given alpha", () => {
        expect(hexToRgba("#ff0000", 0.5)).toBe("rgba(255, 0, 0, 0.5)");
    });

    it("handles full opacity", () => {
        expect(hexToRgba("#00ff00", 1)).toBe("rgba(0, 255, 0, 1)");
    });

    it("handles zero opacity", () => {
        expect(hexToRgba("#0000ff", 0)).toBe("rgba(0, 0, 255, 0)");
    });
});

describe("buildColorPalette", () => {
    it("sets primary color in both themes", () => {
        const result = buildColorPalette("#f28b28");
        expect(result.light.primary).toBe("#f28b28");
        expect(result.dark.primary).toBe("#f28b28");
    });
});

describe("hexToHsl", () => {
    it("converts pure red", () => {
        const {h, s, l} = hexToHsl("#ff0000");
        expect(h).toBeCloseTo(0, 0);
        expect(s).toBeCloseTo(100, 0);
        expect(l).toBeCloseTo(50, 0);
    });

    it("converts pure green", () => {
        const {h, s, l} = hexToHsl("#00ff00");
        expect(h).toBeCloseTo(120, 0);
        expect(s).toBeCloseTo(100, 0);
        expect(l).toBeCloseTo(50, 0);
    });

    it("converts pure blue", () => {
        const {h, s, l} = hexToHsl("#0000ff");
        expect(h).toBeCloseTo(240, 0);
        expect(s).toBeCloseTo(100, 0);
        expect(l).toBeCloseTo(50, 0);
    });

    it("converts white", () => {
        const {h, s, l} = hexToHsl("#ffffff");
        expect(h).toBe(0);
        expect(s).toBe(0);
        expect(l).toBeCloseTo(100, 0);
    });

    it("converts black", () => {
        const {h, s, l} = hexToHsl("#000000");
        expect(h).toBe(0);
        expect(s).toBe(0);
        expect(l).toBe(0);
    });

    it("converts a mid-tone orange", () => {
        const {h, s, l} = hexToHsl("#e6832a");
        expect(h).toBeCloseTo(28, 0);
        expect(s).toBeCloseTo(79, 0);
        expect(l).toBeCloseTo(53, 0);
    });
});

describe("hexToHslVar", () => {
    it("returns HSL string without wrapper", () => {
        const result = hexToHslVar("#ff0000");
        expect(result).toBe("0 100% 50%");
    });

    it("rounds values", () => {
        const result = hexToHslVar("#e6832a");
        expect(result).toMatch(/^\d+ \d+% \d+%$/);
    });
});

describe("lightenToHslVar", () => {
    it("increases lightness by the given amount", () => {
        const base = hexToHsl("#e6832a");
        const result = lightenToHslVar("#e6832a", 0.4);
        const parts = result.split(" ");
        const newL = parseInt(parts[2]);
        expect(newL).toBeGreaterThan(Math.round(base.l));
    });

    it("clamps at 100%", () => {
        expect(lightenToHslVar("#ffffff", 0.5)).toBe("0 0% 100%");
    });
});

describe("darkenToHslVar", () => {
    it("decreases lightness by the given amount", () => {
        const base = hexToHsl("#e6832a");
        const result = darkenToHslVar("#e6832a", 0.4);
        const parts = result.split(" ");
        const newL = parseInt(parts[2]);
        expect(newL).toBeLessThan(Math.round(base.l));
    });

    it("clamps at 0%", () => {
        expect(darkenToHslVar("#000000", 0.5)).toBe("0 0% 0%");
    });
});

describe("lightenHex", () => {
    it("lightens a color", () => {
        const result = lightenHex("#000000", 0.2);
        expect(result).toBe("#333333");
    });

    it("clamps at white", () => {
        const result = lightenHex("#ffffff", 1);
        expect(result).toBe("#ffffff");
    });
});

describe("darkenHex", () => {
    it("darkens a color", () => {
        const result = darkenHex("#ffffff", 0.5);
        expect(result).toBe("#808080");
    });

    it("clamps at black", () => {
        const result = darkenHex("#000000", 1);
        expect(result).toBe("#000000");
    });
});

describe("buildPrimaryColorVars", () => {
    it("returns the primary-derived CSS custom properties", () => {
        const result = buildPrimaryColorVars("#e6832a", false);
        expect(result).toHaveProperty("--primary");
        expect(result).toHaveProperty("--primary-surface");
        expect(result).toHaveProperty("--ring");
    });

    it("leaves the input border neutral", () => {
        expect(buildPrimaryColorVars("#e6832a", false)).not.toHaveProperty("--input");
    });

    it("uses lighten for light mode surface", () => {
        const light = buildPrimaryColorVars("#e6832a", false);
        const dark = buildPrimaryColorVars("#e6832a", true);
        expect(light["--primary-surface"]).not.toBe(dark["--primary-surface"]);
    });

    it("primary and ring share the same value", () => {
        const result = buildPrimaryColorVars("#e6832a", false);
        expect(result["--primary"]).toBe(result["--ring"]);
    });
});

describe("mixHex", () => {
    it("returns the colour itself at full weight", () => {
        expect(mixHex("#c92626", "#ffffff", 1)).toBe("#c92626");
    });

    it("returns the target at zero weight", () => {
        expect(mixHex("#c92626", "#000000", 0)).toBe("#000000");
    });

    it("blends channels by weight", () => {
        expect(mixHex("#ff0000", "#0000ff", 0.5)).toBe("#800080");
    });
});

describe("deriveTintPalette", () => {
    it("lightens text towards white in dark mode", () => {
        expect(deriveTintPalette("#000000", true).text).toBe("#737373");
    });

    it("darkens text towards black in light mode", () => {
        expect(deriveTintPalette("#ffffff", false).text).toBe("#858585");
    });

    it("uses translucent background and border", () => {
        const palette = deriveTintPalette("#ff0000", true);
        expect(palette.background).toBe("rgba(255, 0, 0, 0.18)");
        expect(palette.border).toBe("rgba(255, 0, 0, 0.45)");
    });
});
