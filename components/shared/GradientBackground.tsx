import {Platform, StyleSheet, View, ViewStyle} from "react-native";
import {useThemeStore} from "@/store/theme";
import {useColorScheme} from "@/hooks/useColorScheme";
import {hexToRgba} from "@/lib/color-utils";

type WebViewStyle = ViewStyle & { backgroundImage?: string };

const GRADIENT_DIRECTIONS = ["to right", "to bottom"];

export default function GradientBackground() {
    const {primaryColor} = useThemeStore();
    const colorScheme = useColorScheme();
    const isDark = colorScheme === "dark";

    const opacity = isDark ? 0.12 : 0.08;

    if (Platform.OS === "web") {
        const webStyle: WebViewStyle = {
            ...styles.gradient,
            backgroundImage: `radial-gradient(circle at top left, ${hexToRgba(primaryColor, opacity)} 0%, transparent 60%)`,
        };
        return <View style={webStyle} />;
    }

    const colorStops = [
        `${hexToRgba(primaryColor, opacity)} 0%`,
        `${hexToRgba(primaryColor, opacity * 0.3)} 30%`,
        `${hexToRgba(primaryColor, 0)} 70%`,
    ].join(", ");
    const experimental_backgroundImage = GRADIENT_DIRECTIONS
        .map(direction => `linear-gradient(${direction}, ${colorStops})`)
        .join(", ");

    return <View testID="gradient-background" style={[styles.gradient, {experimental_backgroundImage}]}/>;
}

const styles = StyleSheet.create({
    gradient: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
});
