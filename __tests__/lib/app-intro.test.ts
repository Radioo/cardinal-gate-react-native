import appConfig from "@/app.json";
import {LOGO_HEIGHT, SPLASH_BACKGROUNDS, SPLASH_LOGO_WIDTH} from "@/constants/logo";
import {getIntroLogoOrigin, getIntroPanels, INTRO_LOGO_SCALE, INTRO_SHADOW_REACH} from "@/lib/app-intro";

const SCREENS = [
    ["phone", {width: 402, height: 874}],
    ["small phone", {width: 320, height: 568}],
    ["tablet", {width: 1024, height: 1366}],
    ["landscape tablet", {width: 1366, height: 1024}],
] as const;

describe("app intro", () => {
    it("uses the same backgrounds as the native splash screen", () => {
        const plugin = appConfig.expo.plugins.find(entry => Array.isArray(entry) && entry[0] === "expo-splash-screen");
        const options = (plugin as [string, {backgroundColor: string; dark: {backgroundColor: string}}])[1];
        expect(options.backgroundColor).toBe(SPLASH_BACKGROUNDS.light);
        expect(options.dark.backgroundColor).toBe(SPLASH_BACKGROUNDS.dark);
    });

    it.each(SCREENS)("centers the logo on a %s", (_, size) => {
        const origin = getIntroLogoOrigin(size);
        expect(origin.x + SPLASH_LOGO_WIDTH / 2).toBeCloseTo(size.width / 2);
        expect(origin.y + (LOGO_HEIGHT * INTRO_LOGO_SCALE) / 2).toBeCloseTo(size.height / 2);
    });

    it.each(SCREENS)("moves every panel and its shadow off a %s", (_, size) => {
        const [left, right, bottom] = getIntroPanels(size);
        expect(size.width / 2 + INTRO_SHADOW_REACH + left.travel.x).toBeLessThanOrEqual(0);
        expect(size.width / 2 - INTRO_SHADOW_REACH + right.travel.x).toBeGreaterThanOrEqual(size.width);
        expect(bottom.frame.y + bottom.travel.y).toBeGreaterThanOrEqual(size.height);
    });

    it.each(SCREENS)("draws panels large enough to cover a %s while they rise", (_, size) => {
        const [left, right] = getIntroPanels(size);
        expect(left.frame.x).toBeLessThan(0);
        expect(right.frame.x + right.frame.width).toBeGreaterThan(size.width);
        expect(left.frame.y + left.frame.height + left.travel.y).toBeGreaterThanOrEqual(size.height);
    });
});
