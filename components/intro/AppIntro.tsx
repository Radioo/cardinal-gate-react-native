import {useCallback, useEffect, useState} from "react";
import {Appearance, LayoutChangeEvent, Platform, StyleSheet, View} from "react-native";
import * as SplashScreen from "expo-splash-screen";
import Animated, {
    Easing,
    ReduceMotion,
    SharedValue,
    useAnimatedStyle,
    useFrameCallback,
    useReducedMotion,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";
import Svg, {G, Path} from "react-native-svg";
import {scheduleOnRN} from "react-native-worklets";
import {LOGO_SIDE_COLORS, LOGO_TRIANGLE_COLOR, SPLASH_BACKGROUNDS} from "@/constants/logo";
import {
    getIntroLogoOrigin,
    getIntroPanels,
    INTRO_LOGO_SCALE,
    INTRO_SHADOW_REACH,
    IntroPanel,
    IntroSize,
} from "@/lib/app-intro";
import {holdResponses} from "@/lib/response-hold";

const HOLD_MS = 250;
const MAX_IDLE_WAIT_MS = 300;
const MAX_CALM_WAIT_MS = 300;
const CALM_FRAME_MS = 25;
const CALM_FRAME_COUNT = 3;
const OPEN_MS = 700;
const REDUCED_MOTION_FADE_MS = 200;
const ANDROID_SPLASH_FADE_MS = 100;
const SQUEEZE = 0.06;
const SQUEEZE_END = 0.2;
const RELEASE_END = 0.45;
const OPEN_START = 0.05;
const SHADOW_LAYERS = [0.15, 0.3, 0.5, 0.75, 1];
const SHADOW_LAYER_OPACITY = 0.03;

interface AppIntroProps {
    status: "pending" | "ready" | "error";
    onSplashHidden: () => void;
    onFinished: () => void;
}

interface PanelProps {
    panel: IntroPanel;
    progress: SharedValue<number>;
    children: React.ReactNode;
}

function easeOpen(progress: number) {
    "worklet";
    const elapsed = Math.max(0, (progress - OPEN_START) / (1 - OPEN_START));
    return elapsed < 0.5 ? 8 * elapsed ** 4 : 1 - (2 - 2 * elapsed) ** 4 / 2;
}

function getSqueeze(progress: number) {
    "worklet";
    const press = 1 - (1 - Math.min(1, progress / SQUEEZE_END)) ** 3;
    const release = Math.min(1, Math.max(0, (progress - SQUEEZE_END) / (RELEASE_END - SQUEEZE_END)));
    return 1 - SQUEEZE * press * (1 - release);
}

function MovingPanel({panel, progress, children}: PanelProps) {
    const {frame, travel} = panel;
    const style = useAnimatedStyle(() => {
        const opened = easeOpen(progress.value);
        return {
            transform: [
                {translateX: travel.x * opened},
                {translateY: travel.y * opened},
                {scale: getSqueeze(progress.value)},
            ],
        };
    });

    return (
        <Animated.View style={[StyleSheet.absoluteFill, style]}>
            <Svg
                width={frame.width}
                height={frame.height}
                viewBox={`${frame.x} ${frame.y} ${frame.width} ${frame.height}`}
                style={{position: "absolute", left: frame.x, top: frame.y}}
            >
                {children}
            </Svg>
        </Animated.View>
    );
}

export default function AppIntro({status, onSplashHidden, onFinished}: AppIntroProps) {
    const [scheme] = useState<keyof typeof SPLASH_BACKGROUNDS>(() => Appearance.getColorScheme() === "dark" ? "dark" : "light");
    const [size, setSize] = useState<IntroSize | null>(null);
    const [shown, setShown] = useState(false);
    const [finished, setFinished] = useState(false);
    const reducedMotion = useReducedMotion();
    const progress = useSharedValue(0);
    const fade = useSharedValue(1);
    const calmFrames = useSharedValue(0);
    const started = useSharedValue(false);
    const opening = status === "ready" && shown && !finished;

    useEffect(() => {
        if (status === "error") {
            SplashScreen.hide();
            onSplashHidden();
        }
    }, [status, onSplashHidden]);

    const finish = useCallback(() => {
        setFinished(true);
        onFinished();
    }, [onFinished]);

    const openWhenCalm = useFrameCallback(({timeSincePreviousFrame, timeSinceFirstFrame}) => {
        "worklet";
        if (started.value) {
            return;
        }
        const isCalm = timeSincePreviousFrame !== null && timeSincePreviousFrame < CALM_FRAME_MS;
        calmFrames.value = isCalm ? calmFrames.value + 1 : 0;
        if (calmFrames.value < CALM_FRAME_COUNT && timeSinceFirstFrame < MAX_CALM_WAIT_MS) {
            return;
        }
        started.value = true;
        const onEnd = () => {
            "worklet";
            scheduleOnRN(finish);
        };
        if (reducedMotion) {
            fade.value = withTiming(0, {duration: REDUCED_MOTION_FADE_MS, reduceMotion: ReduceMotion.Never}, onEnd);
        } else {
            progress.value = withTiming(1, {duration: OPEN_MS, easing: Easing.linear}, onEnd);
        }
    }, false);

    useEffect(() => {
        if (!opening) {
            return;
        }
        let releaseResponses: (() => void) | undefined;
        let idleCallback: number | undefined;
        const hold = setTimeout(() => {
            releaseResponses = holdResponses();
            idleCallback = requestIdleCallback(() => openWhenCalm.setActive(true), {timeout: MAX_IDLE_WAIT_MS});
        }, HOLD_MS);
        return () => {
            clearTimeout(hold);
            if (idleCallback !== undefined) cancelIdleCallback(idleCallback);
            openWhenCalm.setActive(false);
            releaseResponses?.();
        };
    }, [opening, openWhenCalm]);

    const fadeStyle = useAnimatedStyle(() => ({opacity: fade.value}));
    const seamCoverStyle = useAnimatedStyle(() => ({opacity: easeOpen(progress.value) > 0 ? 0 : 1}));

    if (finished || status === "error") {
        return null;
    }

    const background = SPLASH_BACKGROUNDS[scheme];
    const panels = size ? getIntroPanels(size) : [];
    const logoOrigin = size ? getIntroLogoOrigin(size) : {x: 0, y: 0};

    const measure = (event: LayoutChangeEvent) => {
        const {width, height} = event.nativeEvent.layout;
        setSize({width, height});
    };

    const revealFromSplash = () => {
        if (Platform.OS === "android") {
            SplashScreen.setOptions({duration: ANDROID_SPLASH_FADE_MS});
        }
        SplashScreen.hide();
        setShown(true);
        onSplashHidden();
    };

    return (
        <Animated.View
            testID="app-intro"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            onLayout={measure}
            style={[StyleSheet.absoluteFill, {overflow: "hidden"}, fadeStyle]}
        >
            {panels.map(panel => (
                <MovingPanel key={panel.name} panel={panel} progress={progress}>
                    {SHADOW_LAYERS.map(layer => (
                        <Path
                            key={layer}
                            d={panel.outline}
                            fill="none"
                            stroke="#000000"
                            strokeOpacity={SHADOW_LAYER_OPACITY}
                            strokeWidth={INTRO_SHADOW_REACH * 2 * layer}
                            strokeLinejoin="round"
                        />
                    ))}
                </MovingPanel>
            ))}
            <Animated.View style={[StyleSheet.absoluteFill, {backgroundColor: background}, seamCoverStyle]}/>
            {panels.map(panel => (
                <MovingPanel key={panel.name} panel={panel} progress={progress}>
                    <Path d={panel.outline} fill={background}/>
                    <G transform={`translate(${logoOrigin.x} ${logoOrigin.y}) scale(${INTRO_LOGO_SCALE})`}>
                        <Path
                            d={panel.logoPath}
                            fill={panel.name === "bottom" ? LOGO_TRIANGLE_COLOR : LOGO_SIDE_COLORS[scheme]}
                        />
                    </G>
                </MovingPanel>
            ))}
            {size && <View testID="app-intro-ready" style={StyleSheet.absoluteFill} onLayout={revealFromSplash}/>}
        </Animated.View>
    );
}
