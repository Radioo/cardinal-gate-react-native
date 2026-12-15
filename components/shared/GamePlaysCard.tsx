import {Pressable, View} from "react-native";
import {ChevronRight} from "lucide-react-native";
import {Card} from "@/components/ui/card";
import {Text} from "@/components/ui/text";
import SeriesIcon from "@/components/shared/SeriesIcon";
import {Series} from "@/enums/series";
import useTheme from "@/hooks/useTheme";
import {getDividerColor} from "@/lib/color-utils";
import {webStyle} from "@/lib/web-style";
import {formatCount} from "@/lib/format-count";

const PRESSED_OPACITY = 0.6;
const ICON_SIZE = 28;
const CHEVRON_SIZE = 16;
const BAR_HEIGHT = 4;
const SHARE_WIDTH = 32;

type GamePlaysCardProps = {
    series: Series;
    title: string;
    count: number;
    totalCount: number;
    onPress?: () => void;
};

function formatShare(share: number): string {
    if (share > 0 && share < 0.01) return "<1%";
    return `${Math.round(share * 100)}%`;
}

export default function GamePlaysCard({series, title, count, totalCount, onPress}: GamePlaysCardProps) {
    const theme = useTheme();
    const share = totalCount > 0 ? count / totalCount : 0;
    const shareText = formatShare(share);

    const card = (
        <Card className="flex-row items-center gap-3 px-3 py-2.5 shadow-none">
            <SeriesIcon series={series} size={ICON_SIZE} color={onPress ? theme.primary : theme.icon}/>
            <View className="flex-1 min-w-0 gap-1">
                <View className="flex-row items-baseline gap-2">
                    <Text className="flex-1 font-semibold text-[15px] leading-5" numberOfLines={1}>{title}</Text>
                    <Text className="text-[12px] leading-5" style={{color: theme.icon}}>
                        <Text className="font-mono font-bold text-[16px] leading-5">{formatCount(count)}</Text> plays
                    </Text>
                </View>
                <View className="flex-row items-center gap-2">
                    <View className="flex-1" style={{height: BAR_HEIGHT, backgroundColor: getDividerColor(theme.text, theme.scheme === "dark")}}>
                        <View testID="play-share-bar" style={{height: BAR_HEIGHT, width: `${share * 100}%`, backgroundColor: theme.primary}}/>
                    </View>
                    <Text className="font-mono text-[12px] leading-4 text-right" style={{color: theme.icon, width: SHARE_WIDTH}}>{shareText}</Text>
                </View>
            </View>
            <View style={{width: CHEVRON_SIZE}}>
                {onPress ? <ChevronRight size={CHEVRON_SIZE} color={theme.icon}/> : null}
            </View>
        </Card>
    );

    if (!onPress) return card;

    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={`Open ${title}, ${formatCount(count)} plays, ${shareText} of total`}
            style={({pressed}) => [webStyle({cursor: "pointer"}), pressed && {opacity: PRESSED_OPACITY}]}
        >
            {card}
        </Pressable>
    );
}
