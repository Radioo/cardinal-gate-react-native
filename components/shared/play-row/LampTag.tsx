import {StyleProp, Text, View, ViewStyle} from "react-native";
import useTheme from "@/hooks/useTheme";
import {deriveTintPalette} from "@/lib/color-utils";

export const LAMP_TAG_WIDTH = 96;
export const LAMP_TAG_HEIGHT = 18;
export const LAMP_TAG_TEXT_STYLE = {fontSize: 11, fontWeight: "700", letterSpacing: 0, lineHeight: 12} as const;
export const LAMP_TAG_FRAME_STYLE = {
    width: LAMP_TAG_WIDTH,
    height: LAMP_TAG_HEIGHT,
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
    borderWidth: 1,
    overflow: "hidden",
} as const;

type LampTagProps = {
    text: string;
    color: string;
    style?: StyleProp<ViewStyle>;
};

export default function LampTag({text, color, style}: LampTagProps) {
    const theme = useTheme();
    const palette = deriveTintPalette(color, theme.scheme === "dark");

    return (
        <View style={[LAMP_TAG_FRAME_STYLE, {backgroundColor: palette.background, borderColor: palette.border}, style]}>
            <Text style={[LAMP_TAG_TEXT_STYLE, {color: palette.text}]} numberOfLines={1}>
                {text}
            </Text>
        </View>
    );
}
