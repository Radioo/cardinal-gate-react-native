import {ReactNode} from "react";
import {View} from "react-native";
import {Text} from "@/components/ui/text";
import useTheme from "@/hooks/useTheme";
import {darkenHex, hexToRgba} from "@/lib/color-utils";

export type PlayStat = {
    label: string;
    value: string;
    width: number;
};

type PlayRowShellProps = {
    difficulty: ReactNode;
    title: string;
    artist?: string;
    score: string;
    grade: string;
    gradeDetail?: string;
    lamp: ReactNode;
    stats?: PlayStat[];
    action?: ReactNode;
};

const COLUMN_GAP = 12;
const TABULAR_NUMS = {fontVariant: ["tabular-nums" as const]};

export default function PlayRowShell({difficulty, title, artist, score, grade, gradeDetail, lamp, stats = [], action}: PlayRowShellProps) {
    const theme = useTheme();
    const isDark = theme.scheme === "dark";
    const mutedText = theme.icon;
    const gradeColor = isDark ? theme.primary : darkenHex(theme.primary, 0.15);

    return (
        <View
            style={{
                paddingHorizontal: 16,
                paddingVertical: 10,
                borderBottomWidth: 1,
                borderBottomColor: hexToRgba(theme.text, isDark ? 0.08 : 0.1),
            }}
        >
            <View className="flex-row" style={{gap: COLUMN_GAP}}>
                {difficulty}
                <View className="flex-1 min-w-0" style={{gap: 2}}>
                    <View className="flex-row items-center" style={{gap: 8}}>
                        <Text className="flex-1 font-semibold text-[15px] leading-5" numberOfLines={1}>
                            {title}
                        </Text>
                        <Text className="font-mono font-bold text-[16px] leading-5" style={TABULAR_NUMS} numberOfLines={1}>
                            {score}
                        </Text>
                    </View>
                    <View className="flex-row items-center" style={{gap: 8}}>
                        <Text className="flex-1 text-[12px] leading-4" style={{color: mutedText}} numberOfLines={1}>
                            {artist ?? ""}
                        </Text>
                        <View className="flex-row items-baseline" style={{gap: 6}}>
                            <Text className="font-extrabold text-[12px] leading-4" style={{color: gradeColor, letterSpacing: 0.24}} numberOfLines={1}>
                                {grade}
                            </Text>
                            {gradeDetail ? (
                                <Text className="font-mono text-[12px] leading-4" style={[TABULAR_NUMS, {color: mutedText}]} numberOfLines={1}>
                                    {gradeDetail}
                                </Text>
                            ) : null}
                        </View>
                    </View>
                </View>
            </View>
            <View
                className="flex-row items-center"
                style={{marginTop: 6, height: 20, gap: 8}}
            >
                {lamp}
                {stats.map((stat) => (
                    <View
                        key={stat.label}
                        testID={`play-stat-${stat.label}`}
                        className="flex-row items-baseline justify-between"
                        style={{width: stat.width, flexShrink: 0}}
                    >
                        <Text className="text-[11px] leading-4" style={{color: mutedText}}>
                            {stat.label}
                        </Text>
                        <Text className="font-mono font-semibold text-[12px] leading-4" style={TABULAR_NUMS} numberOfLines={1}>
                            {stat.value}
                        </Text>
                    </View>
                ))}
                {action ? <View style={{marginLeft: "auto"}}>{action}</View> : null}
            </View>
        </View>
    );
}
