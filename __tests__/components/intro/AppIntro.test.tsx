import React from "react";
import {act, fireEvent, render, screen} from "@testing-library/react-native";
import * as SplashScreen from "expo-splash-screen";
import AppIntro from "@/components/intro/AppIntro";

const mockTimings: {toValue: number; onEnd: () => void}[] = [];
let mockReducedMotion = false;

jest.mock("expo-splash-screen", () => ({hide: jest.fn(), setOptions: jest.fn()}));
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
        useReducedMotion: () => mockReducedMotion,
        useSharedValue: (value: number) => useRef({value}).current,
        withDelay: (_: number, animation: number) => animation,
        withTiming: (toValue: number, _: object, onEnd: () => void) => {
            mockTimings.push({toValue, onEnd});
            return toValue;
        },
    };
});

const onSplashHidden = jest.fn();
const HIDDEN = {includeHiddenElements: true};

async function measureIntro() {
    const intro = screen.getByTestId("app-intro", HIDDEN);
    await fireEvent(intro, "layout", {nativeEvent: {layout: {width: 402, height: 874}}});
    await fireEvent(screen.getByTestId("app-intro-ready", HIDDEN), "layout");
}

async function nextFrame() {
    await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 40));
    });
}

describe("AppIntro", () => {
    beforeEach(() => {
        mockTimings.length = 0;
        mockReducedMotion = false;
        jest.clearAllMocks();
    });

    it("keeps the splash screen up until the matching logo is drawn", async () => {
        await render(<AppIntro status="pending" onSplashHidden={onSplashHidden}/>);
        expect(SplashScreen.hide).not.toHaveBeenCalled();
        expect(onSplashHidden).not.toHaveBeenCalled();
        await measureIntro();
        expect(SplashScreen.hide).toHaveBeenCalled();
        expect(onSplashHidden).toHaveBeenCalled();
    });

    it("holds the logo until accounts are loaded, then opens and removes itself", async () => {
        const {rerender} = await render(<AppIntro status="pending" onSplashHidden={onSplashHidden}/>);
        await measureIntro();
        await nextFrame();
        expect(mockTimings).toHaveLength(0);

        await rerender(<AppIntro status="ready" onSplashHidden={onSplashHidden}/>);
        await nextFrame();
        expect(mockTimings.map(timing => timing.toValue)).toEqual([1]);

        await act(async () => mockTimings[0].onEnd());
        expect(screen.queryByTestId("app-intro", HIDDEN)).toBeNull();
    });

    it("fades instead of moving when reduced motion is on", async () => {
        mockReducedMotion = true;
        await render(<AppIntro status="ready" onSplashHidden={onSplashHidden}/>);
        await measureIntro();
        await nextFrame();
        expect(mockTimings.map(timing => timing.toValue)).toEqual([0]);
    });

    it("gets out of the way when accounts fail to load", async () => {
        await render(<AppIntro status="error" onSplashHidden={onSplashHidden}/>);
        expect(SplashScreen.hide).toHaveBeenCalled();
        expect(onSplashHidden).toHaveBeenCalled();
        expect(screen.queryByTestId("app-intro", HIDDEN)).toBeNull();
    });
});
