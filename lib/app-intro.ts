import {LOGO_HEIGHT, LOGO_PATHS, LOGO_WIDTH, SPLASH_LOGO_WIDTH} from "@/constants/logo";

export type IntroPanelName = "left" | "right" | "bottom";

export interface IntroSize {
    width: number;
    height: number;
}

export interface IntroPanel {
    name: IntroPanelName;
    outline: string;
    logoPath: string;
    frame: {x: number; y: number; width: number; height: number};
    travel: {x: number; y: number};
}

const CUT_SLOPE = 1.4707;
const CUT_START = 177.4;
const SIDE_RISE = 0.08;
const OVERSCAN = 0.06;
const SIDE_TRAVEL = 1.15;
const BOTTOM_TRAVEL = 1.1;

export const INTRO_SHADOW_REACH = 18;
export const INTRO_LOGO_SCALE = SPLASH_LOGO_WIDTH / LOGO_WIDTH;

export function getIntroLogoOrigin({width, height}: IntroSize) {
    return {
        x: (width - SPLASH_LOGO_WIDTH) / 2,
        y: (height - LOGO_HEIGHT * INTRO_LOGO_SCALE) / 2,
    };
}

function toPath(points: [number, number][]) {
    return `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}Z`;
}

export function getIntroPanels(size: IntroSize): IntroPanel[] {
    const {width, height} = size;
    const centerX = width / 2;
    const apexY = getIntroLogoOrigin(size).y + CUT_START * INTRO_LOGO_SCALE;
    const rise = height * SIDE_RISE;
    const overscan = Math.ceil(Math.max(width, height) * OVERSCAN + rise);
    const top = -overscan;
    const bottom = height + overscan;
    const reach = (bottom - apexY) / CUT_SLOPE;
    const side = Math.max(centerX + overscan, reach);
    const sideTravel = centerX * SIDE_TRAVEL + INTRO_SHADOW_REACH;
    const frameHeight = bottom - top;

    return [
        {
            name: "left",
            outline: toPath([[centerX - side, top], [centerX, top], [centerX, apexY], [centerX - reach, bottom], [centerX - side, bottom]]),
            logoPath: LOGO_PATHS.left,
            frame: {x: -overscan, y: top, width: centerX + overscan + INTRO_SHADOW_REACH, height: frameHeight},
            travel: {x: -sideTravel, y: -rise},
        },
        {
            name: "right",
            outline: toPath([[centerX + side, top], [centerX, top], [centerX, apexY], [centerX + reach, bottom], [centerX + side, bottom]]),
            logoPath: LOGO_PATHS.right,
            frame: {x: centerX - INTRO_SHADOW_REACH, y: top, width: centerX + overscan + INTRO_SHADOW_REACH, height: frameHeight},
            travel: {x: sideTravel, y: -rise},
        },
        {
            name: "bottom",
            outline: toPath([[centerX, apexY], [centerX + reach, bottom], [centerX - reach, bottom]]),
            logoPath: LOGO_PATHS.triangle,
            frame: {
                x: -overscan,
                y: apexY - INTRO_SHADOW_REACH,
                width: width + overscan * 2,
                height: bottom - apexY + INTRO_SHADOW_REACH,
            },
            travel: {x: 0, y: (height - apexY) * BOTTOM_TRAVEL + INTRO_SHADOW_REACH},
        },
    ];
}
