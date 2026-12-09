import {useEffect, useState} from "react";
import {
    cancelAnimation,
    Easing,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withRepeat,
    withTiming,
} from "react-native-reanimated";

const DEFAULT_DELAY_MS = 150;
const PULSE_DURATION_MS = 900;
const PULSE_MIN_OPACITY = 0.5;

export default function useSkeletonPulse(active: boolean, delayMs: number = DEFAULT_DELAY_MS) {
    const [delayElapsed, setDelayElapsed] = useState(false);
    const [lastActive, setLastActive] = useState(active);
    if (active !== lastActive) {
        setLastActive(active);
        setDelayElapsed(false);
    }
    const visible = active && (delayMs <= 0 || delayElapsed);
    const reducedMotion = useReducedMotion();
    const opacity = useSharedValue(1);

    useEffect(() => {
        if (!active || delayMs <= 0) {
            return;
        }
        const timer = setTimeout(() => setDelayElapsed(true), delayMs);
        return () => clearTimeout(timer);
    }, [active, delayMs]);

    useEffect(() => {
        if (!visible || reducedMotion) {
            opacity.value = 1;
            return;
        }
        opacity.value = withRepeat(
            withTiming(PULSE_MIN_OPACITY, {duration: PULSE_DURATION_MS, easing: Easing.inOut(Easing.ease)}),
            -1,
            true,
        );
        return () => cancelAnimation(opacity);
    }, [visible, reducedMotion, opacity]);

    const pulseStyle = useAnimatedStyle(() => ({opacity: opacity.value}));

    return {visible, pulseStyle};
}
