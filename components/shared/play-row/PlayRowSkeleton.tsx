import {DimensionValue, View} from "react-native";
import useTheme from "@/hooks/useTheme";
import {hexToRgba} from "@/lib/color-utils";
import {LAMP_TAG_HEIGHT, LAMP_TAG_WIDTH} from "@/components/shared/play-row/LampTag";

type PlayRowSkeletonProps = {
    statWidths: number[];
    variant?: number;
};

const TITLE_WIDTHS: DimensionValue[] = ["62%", "48%", "74%", "55%", "40%"];
const ARTIST_WIDTHS: DimensionValue[] = ["38%", "52%", "30%", "45%", "34%"];
const STAT_LABEL_WIDTH = 14;
const STAT_VALUE_WIDTH = 22;

function pick<T>(values: T[], variant: number): T {
    return values[Math.abs(variant) % values.length];
}

export default function PlayRowSkeleton({statWidths, variant = 0}: PlayRowSkeletonProps) {
    const theme = useTheme();
    const isDark = theme.scheme === "dark";
    const block = hexToRgba(theme.text, isDark ? 0.1 : 0.07);

    return (
        <View
            testID="play-row-skeleton"
            style={{
                paddingHorizontal: 16,
                paddingVertical: 10,
                borderBottomWidth: 1,
                borderBottomColor: hexToRgba(theme.text, isDark ? 0.08 : 0.1),
            }}
        >
            <View className="flex-row" style={{gap: 12}}>
                <View style={{width: 40, height: 38, backgroundColor: block}}/>
                <View className="flex-1 min-w-0" style={{gap: 2}}>
                    <View className="flex-row items-center" style={{height: 20, gap: 8}}>
                        <View className="flex-1">
                            <View style={{width: pick(TITLE_WIDTHS, variant), height: 12, backgroundColor: block}}/>
                        </View>
                        <View style={{width: 64, height: 12, backgroundColor: block}}/>
                    </View>
                    <View className="flex-row items-center" style={{height: 16, gap: 8}}>
                        <View className="flex-1">
                            <View style={{width: pick(ARTIST_WIDTHS, variant), height: 9, backgroundColor: block}}/>
                        </View>
                        <View style={{width: 44, height: 9, backgroundColor: block}}/>
                    </View>
                </View>
            </View>
            <View className="flex-row items-center" style={{marginTop: 6, height: 20, gap: 8}}>
                <View style={{width: LAMP_TAG_WIDTH, height: LAMP_TAG_HEIGHT, backgroundColor: block}}/>
                {statWidths.map((width, index) => (
                    <View
                        key={index}
                        testID="play-row-skeleton-stat"
                        className="flex-row items-center justify-between"
                        style={{width, flexShrink: 0}}
                    >
                        <View style={{width: STAT_LABEL_WIDTH, height: 8, backgroundColor: block}}/>
                        <View style={{width: STAT_VALUE_WIDTH, height: 9, backgroundColor: block}}/>
                    </View>
                ))}
            </View>
        </View>
    );
}
