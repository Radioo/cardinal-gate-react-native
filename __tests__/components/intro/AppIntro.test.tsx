import React from "react";
import {act, fireEvent, render, screen} from "@testing-library/react-native";
import * as SplashScreen from "expo-splash-screen";
import AppIntro from "@/components/intro/AppIntro";

const mockTimings: {toValue: number; onEnd: () => void}[] = [];
const mockFrames: {run: (frame: {timeSincePreviousFrame: number | null; timeSinceFirstFrame: number}) => void; callback: {setActive: jest.Mock}} = {
    run: () => undefined,
    callback: {setActive: jest.fn()},
};
let mockReducedMotion = false;

jest.mock("expo-splash-screen", () => ({hide: jest.fn(), setOptions: jest.fn()}));
jest.mock("@/lib/response-hold", () => ({
    holdResponses: () => {
        mockHold();
        return mockRelease;
    },
}));
jest.mock("react-native-worklets", () => ({scheduleOnRN: (run: () => void) => run()}));
jest.mock("react-native-svg", () => ({__esModule: true, default: "Svg", G: "G", Path: "Path"}));
jest.mock("react-native-reanimated", () => {
    const {View} = require("react-native");
    const {useRef} = require("react");
    return {
        __esModule: true,
        default: {View},
        Easing: {linear: (value: number) => value},
        ReduceMotion: {Never: "never"},
        useAnimatedStyle: (build: () => object) => build(),
        useFrameCallback: (onFrame: (frame: {timeSincePreviousFrame: number | null; timeSinceFirstFrame: number}) => void) => {
            mockFrames.run = onFrame;
            return mockFrames.callback;
        },
        useReducedMotion: () => mockReducedMotion,
        useSharedValue: (value: number) => useRef({value}).current,
        withTiming: (toValue: number, _: object, onEnd: () => void) => {
            mockTimings.push({toValue, onEnd});
            return toValue;
        },
    };
});

const onSplashHidden = jest.fn();
const onFinished = jest.fn();
const mockRelease = jest.fn();
const mockHold = jest.fn();
let runWhenIdle: (() => void) | undefined;
const HIDDEN = {includeHiddenElements: true};

async function measureIntro() {
    const intro = screen.getByTestId("app-intro", HIDDEN);
    await fireEvent(intro, "layout", {nativeEvent: {layout: {width: 402, height: 874}}});
    await fireEvent(screen.getByTestId("app-intro-ready", HIDDEN), "layout");
}

async function wait(ms: number) {
    await act(async () => {
        await new Promise(resolve => setTimeout(resolve, ms));
    });
}

async function holdLogo() {
    await wait(300);
}

async function drawFrames(gaps: number[]) {
    let elapsed = 0;
    await act(async () => gaps.forEach(gap => {
        elapsed += gap;
        mockFrames.run({timeSincePreviousFrame: gap, timeSinceFirstFrame: elapsed});
    }));
}

async function settlePage() {
    await act(async () => runWhenIdle?.());
    if (mockFrames.callback.setActive.mock.lastCall?.[0]) await drawFrames([16, 16, 16]);
}

describe("AppIntro", () => {
    beforeEach(() => {
        mockTimings.length = 0;
        mockReducedMotion = false;
        jest.clearAllMocks();
        runWhenIdle = undefined;
        global.requestIdleCallback = jest.fn((run: () => void) => {
            runWhenIdle = run;
            return 1;
        }) as unknown as typeof requestIdleCallback;
        global.cancelIdleCallback = jest.fn();
    });

    it("keeps the splash screen up until the matching logo is drawn", async () => {
        await render(<AppIntro status="pending" onSplashHidden={onSplashHidden} onFinished={onFinished}/>);
        expect(SplashScreen.hide).not.toHaveBeenCalled();
        expect(onSplashHidden).not.toHaveBeenCalled();
        await measureIntro();
        expect(SplashScreen.hide).toHaveBeenCalled();
        expect(onSplashHidden).toHaveBeenCalled();
    });

    it("holds the logo until accounts are loaded, then opens and removes itself", async () => {
        const {rerender} = await render(<AppIntro status="pending" onSplashHidden={onSplashHidden} onFinished={onFinished}/>);
        await measureIntro();
        await holdLogo();
        await settlePage();
        expect(mockTimings).toHaveLength(0);

        await rerender(<AppIntro status="ready" onSplashHidden={onSplashHidden} onFinished={onFinished}/>);
        await holdLogo();
        await settlePage();
        expect(mockTimings.map(timing => timing.toValue)).toEqual([1]);

        await act(async () => mockTimings[0].onEnd());
        expect(screen.queryByTestId("app-intro", HIDDEN)).toBeNull();
        expect(onFinished).toHaveBeenCalledTimes(1);
        expect(mockFrames.callback.setActive).toHaveBeenLastCalledWith(false);
    });

    it("opens only once the page underneath has settled", async () => {
        await render(<AppIntro status="ready" onSplashHidden={onSplashHidden} onFinished={onFinished}/>);
        await measureIntro();
        await holdLogo();
        expect(mockFrames.callback.setActive).not.toHaveBeenCalledWith(true);
        await act(async () => runWhenIdle?.());
        expect(mockFrames.callback.setActive).toHaveBeenLastCalledWith(true);
        await drawFrames([16, 16, 90, 16, 16]);
        expect(mockTimings).toHaveLength(0);
        await drawFrames([16]);
        expect(mockTimings).toHaveLength(1);
        await drawFrames([16, 16, 16, 16]);
        expect(mockTimings).toHaveLength(1);
    });

    it("opens anyway when the page never settles", async () => {
        await render(<AppIntro status="ready" onSplashHidden={onSplashHidden} onFinished={onFinished}/>);
        await measureIntro();
        await holdLogo();
        await act(async () => runWhenIdle?.());
        await drawFrames([100, 100]);
        expect(mockTimings).toHaveLength(0);
        await drawFrames([100, 100, 100]);
        expect(mockTimings).toHaveLength(1);
    });

    it("holds back arriving data only while it opens", async () => {
        await render(<AppIntro status="ready" onSplashHidden={onSplashHidden} onFinished={onFinished}/>);
        await measureIntro();
        expect(mockHold).not.toHaveBeenCalled();
        await holdLogo();
        await settlePage();
        expect(mockHold).toHaveBeenCalledTimes(1);
        expect(mockRelease).not.toHaveBeenCalled();
        await act(async () => mockTimings[0].onEnd());
        expect(mockRelease).toHaveBeenCalledTimes(1);
    });

    it("lets data through again when it is removed early", async () => {
        const {unmount} = await render(<AppIntro status="ready" onSplashHidden={onSplashHidden} onFinished={onFinished}/>);
        await measureIntro();
        await holdLogo();
        await unmount();
        expect(mockRelease).toHaveBeenCalledTimes(1);
    });

    it("fades instead of moving when reduced motion is on", async () => {
        mockReducedMotion = true;
        await render(<AppIntro status="ready" onSplashHidden={onSplashHidden} onFinished={onFinished}/>);
        await measureIntro();
        await holdLogo();
        await settlePage();
        expect(mockTimings.map(timing => timing.toValue)).toEqual([0]);
    });

    it("gets out of the way when accounts fail to load", async () => {
        await render(<AppIntro status="error" onSplashHidden={onSplashHidden} onFinished={onFinished}/>);
        expect(SplashScreen.hide).toHaveBeenCalled();
        expect(onSplashHidden).toHaveBeenCalled();
        expect(screen.queryByTestId("app-intro", HIDDEN)).toBeNull();
    });
});
