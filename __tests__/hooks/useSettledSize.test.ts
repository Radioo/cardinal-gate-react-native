import {act, renderHook} from "@testing-library/react-native";
import {Keyboard, type LayoutChangeEvent, Platform} from "react-native";
import useSettledSize from "@/hooks/useSettledSize";

const listeners: Record<string, () => void> = {};

const layoutOf = (width: number, height: number) =>
    ({nativeEvent: {layout: {x: 0, y: 0, width, height}}}) as LayoutChangeEvent;

describe("useSettledSize", () => {
    beforeEach(() => {
        jest.useFakeTimers();
        jest.replaceProperty(Platform, "OS", "web");
        jest.spyOn(Keyboard, "addListener").mockImplementation((event, listener) => {
            listeners[event] = listener as () => void;
            return {remove: jest.fn()} as never;
        });
    });

    afterEach(() => {
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    const waitToSettle = () => act(async () => jest.advanceTimersByTime(300));

    it("leaves out the height covered by system bars", async () => {
        const {result} = await renderHook(() => useSettledSize({coveredHeight: 120}));
        await act(async () => result.current.onLayout(layoutOf(834, 1194)));
        expect(result.current.size).toEqual({width: 834, height: 1074});
    });

    it("follows a change in the covered height", async () => {
        const {result, rerender} = await renderHook(({covered}: {covered: number}) => useSettledSize({coveredHeight: covered}), {initialProps: {covered: 20}});
        await act(async () => result.current.onLayout(layoutOf(834, 1194)));
        await rerender({covered: 120});
        await waitToSettle();
        expect(result.current.size).toEqual({width: 834, height: 1074});
    });

    it("keeps its size while the keyboard is open", async () => {
        const {result} = await renderHook(() => useSettledSize());
        await act(async () => result.current.onLayout(layoutOf(834, 1194)));
        await act(async () => listeners.keyboardWillShow());
        await act(async () => result.current.onLayout(layoutOf(834, 800)));
        await waitToSettle();
        expect(result.current.size).toEqual({width: 834, height: 1194});
        await act(async () => result.current.onLayout(layoutOf(834, 1194)));
        await act(async () => listeners.keyboardDidHide());
        await waitToSettle();
        expect(result.current.size).toEqual({width: 834, height: 1194});
    });

    it("catches up after the keyboard closes on a rotated screen", async () => {
        const {result} = await renderHook(() => useSettledSize());
        await act(async () => result.current.onLayout(layoutOf(834, 1194)));
        await act(async () => listeners.keyboardDidShow());
        await act(async () => result.current.onLayout(layoutOf(1194, 834)));
        await act(async () => listeners.keyboardDidHide());
        await waitToSettle();
        expect(result.current.size).toEqual({width: 1194, height: 834});
    });

    it("waits for the native bars before reporting its first size", async () => {
        jest.replaceProperty(Platform, "OS", "ios");
        const {result, rerender} = await renderHook(({covered}: {covered: number}) => useSettledSize({coveredHeight: covered}), {initialProps: {covered: 0}});
        await act(async () => result.current.onLayout(layoutOf(834, 1194)));
        expect(result.current.size).toBeNull();
        await rerender({covered: 120});
        await act(async () => jest.advanceTimersByTime(50));
        expect(result.current.size).toEqual({width: 834, height: 1074});
    });

    it("reports nothing until a hidden tab is opened", async () => {
        const {result, rerender} = await renderHook(
            (props: {coveredHeight: number; paused: boolean}) => useSettledSize(props),
            {initialProps: {coveredHeight: 20, paused: true}},
        );
        await act(async () => result.current.onLayout(layoutOf(834, 1194)));
        await waitToSettle();
        expect(result.current.size).toBeNull();
        await rerender({coveredHeight: 120, paused: false});
        await waitToSettle();
        expect(result.current.size).toEqual({width: 834, height: 1074});
    });
});
