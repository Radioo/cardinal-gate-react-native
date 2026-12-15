import {IidxWidgetPlay} from "@/types/iidx-widget";

const SMALL_MAX_WIDTH = 260;
const LARGE_MIN_HEIGHT = 260;
const MAX_FONT_SCALE = 1.3;
const MIN_ROW_HEIGHT = 24;
const LARGE_TOP_HEIGHT = 78;
const TWO_LINE_TITLE_MIN_HEIGHT = 185;
const CLEAR_TAG_MIN_HEIGHT = 150;

export const ANDROID_WIDGET_PADDING = 14;
export const ANDROID_WIDGET_PLAY_COUNT = 25;

export type AndroidWidgetLayout = {
    kind: "small" | "medium" | "large";
    scale: number;
    rows: number;
    rowHeight: number;
    titleLines: 1 | 2;
    showClearTag: boolean;
};

function fitRows(available: number, scale: number) {
    const fitting = Math.floor(available / (MIN_ROW_HEIGHT * scale));
    const rows = Math.max(1, Math.min(ANDROID_WIDGET_PLAY_COUNT - 1, fitting));
    return {rows, rowHeight: Math.floor(available / rows)};
}

export function getAndroidWidgetLayout(width: number, height: number, fontScale: number): AndroidWidgetLayout {
    const scale = Math.min(Math.max(fontScale, 1), MAX_FONT_SCALE);
    const innerHeight = height - ANDROID_WIDGET_PADDING * 2;
    const text = {
        scale,
        titleLines: height / scale >= TWO_LINE_TITLE_MIN_HEIGHT ? 2 as const : 1 as const,
        showClearTag: height / scale >= CLEAR_TAG_MIN_HEIGHT,
    };

    if (width / scale < SMALL_MAX_WIDTH) return {kind: "small", rows: 0, rowHeight: 0, ...text};
    if (height / scale < LARGE_MIN_HEIGHT) {
        return {kind: "medium", ...fitRows(innerHeight, scale), ...text};
    }
    return {kind: "large", ...fitRows(innerHeight - LARGE_TOP_HEIGHT * scale, scale), ...text};
}

export function formatPlayTime(recordedAt: number, now: Date): string {
    if (recordedAt === 0) return "";
    const played = new Date(recordedAt);
    return played.toDateString() === now.toDateString()
        ? played.toLocaleTimeString(undefined, {hour: "2-digit", minute: "2-digit"})
        : played.toLocaleDateString(undefined, {day: "numeric", month: "short"});
}

export function describePlay(play: IidxWidgetPlay): string {
    return [play.title, `${play.difficulty} ${play.level}`, play.clearName, `grade ${play.grade}`, `score ${play.score}`].join(", ");
}
