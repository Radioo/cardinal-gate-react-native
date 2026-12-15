import {formatPlayTime, getAndroidWidgetLayout} from "@/lib/android-iidx-widget";

describe("getAndroidWidgetLayout", () => {
    it("picks a layout for the widget's size", () => {
        expect(getAndroidWidgetLayout(180, 204, 1)).toMatchObject({kind: "small", rows: 0, titleLines: 2, showClearTag: true});
        expect(getAndroidWidgetLayout(374, 204, 1)).toMatchObject({kind: "medium", rows: 7, rowHeight: 25});
        expect(getAndroidWidgetLayout(374, 311, 1)).toMatchObject({kind: "large", rows: 8});
        expect(getAndroidWidgetLayout(374, 600, 1)).toMatchObject({kind: "large", rows: 20});
    });

    it("fills the height with rows instead of stretching them", () => {
        for (let height = 110; height <= 600; height += 10) {
            expect(getAndroidWidgetLayout(374, height, 1).rowHeight).toBeLessThan(33);
        }
    });

    it("drops details that would not fit a short widget", () => {
        expect(getAndroidWidgetLayout(374, 110, 1)).toMatchObject({kind: "medium", rows: 3, titleLines: 1, showClearTag: false});
    });

    it("shows fewer, taller rows with larger system text, up to a limit", () => {
        const normal = getAndroidWidgetLayout(374, 311, 1);
        const larger = getAndroidWidgetLayout(374, 360, 1.3);

        expect(larger.rows).toBeLessThanOrEqual(normal.rows);
        expect(larger.rowHeight).toBeGreaterThan(normal.rowHeight);
        expect(getAndroidWidgetLayout(374, 360, 2)).toEqual(larger);
    });

    it.each([[374, 204], [374, 311], [420, 480], [600, 130]])("keeps all rows inside a %ix%i widget", (width, height) => {
        const {rows, rowHeight} = getAndroidWidgetLayout(width, height, 1);
        expect(rows * rowHeight).toBeLessThanOrEqual(height - 28);
    });
});

describe("formatPlayTime", () => {
    const now = new Date(2026, 11, 15, 18, 0);

    it("shows a time for today and a date for earlier days", () => {
        expect(formatPlayTime(new Date(2026, 11, 15, 9, 5).getTime(), now)).toMatch(/9:05/);
        expect(formatPlayTime(new Date(2026, 11, 14, 9, 5).getTime(), now)).toMatch(/14/);
    });

    it("shows nothing when the time is unknown", () => {
        expect(formatPlayTime(0, now)).toBe("");
    });
});
