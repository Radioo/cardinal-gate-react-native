import {Fragment} from "react";
import {StyleProp, Text, View, ViewStyle} from "react-native";

type ChipSegment = {
    text: string;
    background: string;
    textColor: string;
    textStyle?: "label" | "mono" | "stamp" | "gd";
    paddingHorizontal?: number;
};

type ChipProps = {
    height: number;
    border: string;
    borderWidth?: number;
    showDividers?: boolean;
    layout?: "fill" | "tight";
    segments: ChipSegment[];
    style?: StyleProp<ViewStyle>;
};

const TEXT_CLASS: Record<NonNullable<ChipSegment["textStyle"]>, string> = {
    label: "font-bold text-[10px]",
    mono: "font-mono font-bold text-[12px]",
    stamp: "font-mono font-semibold text-[10px]",
    gd: "text-white text-[14px]",
};

const TEXT_STYLE: Record<NonNullable<ChipSegment["textStyle"]>, {letterSpacing: number; lineHeight: number}> = {
    label: {letterSpacing: 1.6, lineHeight: 12},
    mono: {letterSpacing: 0.3, lineHeight: 12},
    stamp: {letterSpacing: 1.4, lineHeight: 12},
    gd: {letterSpacing: 0, lineHeight: 18},
};

export default function Chip({height, border, borderWidth = 1, showDividers = true, layout = "fill", segments, style}: ChipProps) {
    const isTight = layout === "tight";
    return (
        <View
            style={[
                {
                    flexDirection: "row",
                    flexShrink: 0,
                    minHeight: height,
                    borderWidth,
                    borderColor: border,
                    backgroundColor: border,
                    overflow: "hidden",
                    ...(isTight ? {alignSelf: "flex-start"} : null),
                },
                style,
            ]}
        >
            {segments.map((segment, index) => {
                const variant = segment.textStyle ?? "label";
                return (
                    <Fragment key={index}>
                        {showDividers && index > 0 && <View style={{width: 1, alignSelf: "stretch", backgroundColor: border}}/>}
                        <View
                            style={{
                                justifyContent: "center",
                                alignSelf: "stretch",
                                paddingHorizontal: segment.paddingHorizontal ?? 8,
                                backgroundColor: segment.background,
                            }}
                        >
                            <Text
                                className={TEXT_CLASS[variant]}
                                style={{color: segment.textColor, ...TEXT_STYLE[variant]}}
                                numberOfLines={1}
                            >
                                {segment.text}
                            </Text>
                        </View>
                    </Fragment>
                );
            })}
        </View>
    );
}
