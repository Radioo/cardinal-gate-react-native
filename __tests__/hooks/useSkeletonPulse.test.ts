import {act, renderHook} from "@testing-library/react-native";
import useSkeletonPulse from "@/hooks/useSkeletonPulse";

let mockReducedMotion = false;
const mockWithRepeat = jest.fn((value: number) => value);

jest.mock("react-native-reanimated", () => ({
    __esModule: true,
    useSharedValue: (value: number) => ({value}),
    useAnimatedStyle: (fn: () => Record<string, unknown>) => fn(),
    useReducedMotion: () => mockReducedMotion,
    withTiming: (value: number) => value,
    withRepeat: (value: number) => mockWithRepeat(value),
    cancelAnimation: jest.fn(),
    Easing: {inOut: () => () => 0, ease: () => 0},
}));

describe("useSkeletonPulse", () => {
    beforeEach(() => {
        jest.useFakeTimers();
        mockReducedMotion = false;
        mockWithRepeat.mockClear();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it("stays hidden until the delay has passed", async () => {
        const {result} = await renderHook(() => useSkeletonPulse(true, 150));
        expect(result.current.visible).toBe(false);
        await act(async () => {
            jest.advanceTimersByTime(150);
        });
        expect(result.current.visible).toBe(true);
    });

    it("never shows when nothing is loading", async () => {
        const {result} = await renderHook(() => useSkeletonPulse(false, 150));
        await act(async () => {
            jest.advanceTimersByTime(500);
        });
        expect(result.current.visible).toBe(false);
    });

    it("hides again once loading finishes", async () => {
        const {result, rerender} = await renderHook<ReturnType<typeof useSkeletonPulse>, {active: boolean}>(
            ({active}) => useSkeletonPulse(active, 0),
            {initialProps: {active: true}},
        );
        expect(result.current.visible).toBe(true);
        await rerender({active: false});
        expect(result.current.visible).toBe(false);
    });

    it("pulses when motion is allowed", async () => {
        await renderHook(() => useSkeletonPulse(true, 0));
        expect(mockWithRepeat).toHaveBeenCalled();
    });

    it("stays still when reduce motion is on", async () => {
        mockReducedMotion = true;
        const {result} = await renderHook(() => useSkeletonPulse(true, 0));
        expect(mockWithRepeat).not.toHaveBeenCalled();
        expect(result.current.pulseStyle).toEqual({opacity: 1});
    });
});
