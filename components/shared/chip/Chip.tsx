import {Fragment} from "react";
import {StyleProp, Text, View, ViewStyle} from "react-native";

type ChipSegment = {
    text: string;
    background: string;
    textColor: string;
    /** 'label' = bold 10px (chip body). 'mono' = mono bold 12px (level/accent). 'stamp' = mono semibold 10px (play-style stamp). 'gd' = white 14px (no letter-spacing). */
    textStyle?: "label" | "mono" | "stamp" | "gd";
    paddingHorizontal?: number;
};

type ChipProps = {
    height: number;
    border: string;
    /** Outer border thickness in px. Defaults to 1. */
    borderWidth?: number;
    /** Whether to render a 1px divider between segments. Defaults to true. */
    showDividers?: boolean;
    /**
     * Layout mode. 'fill' (default) lets the chip stretch to fill its parent's
     * cross-axis (used by play-row difficulty chips alongside a song title).
     * 'tight' wraps the chip to its content width via alignSelf: flex-start
     * (used by single-segment clear-type chips inside a column flex parent).
     * In both modes segments stretch vertically to fill the chip's height so
     * their backgrounds tile the full chip; text is vertically centered by
     * the segment View's justifyContent.
     */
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

/**
 * Tinted-section chip used by game-specific difficulty and clear-type indicators.
 * Each segment is rendered with the supplied background; segments are separated
 * by an optional 1px divider in the chip's border color.
 */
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
                    // Android: sub-pixel gaps between segment Views and the
                    // inner edge of borderWidth show through as background
                    // slivers. Painting the container in the border color
                    // makes any bleed read as the border itself.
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
