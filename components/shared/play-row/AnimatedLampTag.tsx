import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
    interpolateColor,
    withRepeat,
} from "react-native-reanimated";
import React, {useEffect} from "react";
import {StyleProp, ViewStyle} from "react-native";
import useTheme from "@/hooks/useTheme";
import {LAMP_TAG_FRAME_STYLE, LAMP_TAG_TEXT_STYLE} from "@/components/shared/play-row/LampTag";

export type AnimatedLampPalette = {
    bg: string[];
    text: string[];
    border: string[];
};

type AnimatedLampTagProps = {
    label: string;
    light: AnimatedLampPalette;
    dark: AnimatedLampPalette;
    style?: StyleProp<ViewStyle>;
};

const ANIMATION_DURATION_MS = 2400;

export default function AnimatedLampTag({label, light, dark, style}: AnimatedLampTagProps) {
    const theme = useTheme();
    const palette = theme.scheme === "dark" ? dark : light;
    const progress = useSharedValue(0);

    useEffect(() => {
        progress.value = withRepeat(withTiming(1, {duration: ANIMATION_DURATION_MS}), -1);
    }, [progress]);

    const stops = [0, 0.33, 0.66, 1];

    const containerAnimated = useAnimatedStyle(() => ({
        backgroundColor: interpolateColor(progress.value, stops, palette.bg),
        borderColor: interpolateColor(progress.value, stops, palette.border),
    }));

    const textAnimated = useAnimatedStyle(() => ({
        color: interpolateColor(progress.value, stops, palette.text),
    }));

    return (
        <Animated.View style={[LAMP_TAG_FRAME_STYLE, containerAnimated, style]}>
            <Animated.Text style={[LAMP_TAG_TEXT_STYLE, textAnimated]} numberOfLines={1}>
                {label}
            </Animated.Text>
        </Animated.View>
    );
}
