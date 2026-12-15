import {View} from "react-native";
import SeriesIcon from "@/components/shared/SeriesIcon";
import {Text} from "@/components/ui/text";
import {Series} from "@/enums/series";
import useTheme from "@/hooks/useTheme";

const ICON_SIZE = 48;

type ProfileHeaderProps = {
    series: Series;
    name: string;
    arcadeId?: string;
};

export default function ProfileHeader({series, name, arcadeId}: ProfileHeaderProps) {
    const theme = useTheme();

    return (
        <View className="flex-row items-center gap-4 px-1 pt-2.5 pb-4">
            <SeriesIcon series={series} size={ICON_SIZE} color={theme.primary}/>
            <View className="flex-1 min-w-0">
                <Text className="font-bold text-2xl leading-8" numberOfLines={1}>{name}</Text>
                {arcadeId ? <Text className="font-mono text-sm" style={{color: theme.icon}}>{arcadeId}</Text> : null}
            </View>
        </View>
    );
}
