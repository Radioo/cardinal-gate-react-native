import {Platform, ViewStyle, TextStyle} from "react-native";

type WebOnlyStyle = {
    cursor?: "pointer" | "default" | "text" | "wait" | "help";
};

export function webStyle(style: WebOnlyStyle): ViewStyle {
    if (Platform.OS !== "web") return {};
    return style as ViewStyle;
}

export type WebTextStyle = TextStyle & {
    backgroundImage?: string;
    WebkitBackgroundClip?: "text" | "border-box" | "padding-box" | "content-box";
    WebkitTextFillColor?: string;
};

export function webTextStyle(style: WebTextStyle): TextStyle {
    if (Platform.OS !== "web") return {};
    return style as TextStyle;
}
