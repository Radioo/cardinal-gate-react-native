import {memo} from "react";
import {View} from "react-native";
import GdDifficultyTile from "@/components/gd/GdDifficultyTile";
import ListRow from "@/components/shared/ListRow";
import {Text} from "@/components/ui/text";
import {GdDifficultyType} from "@/enums/gd-difficulty-type";
import useTheme from "@/hooks/useTheme";
import {formatGdHundredthsValue} from "@/services/game";
import {GdMusicSkillItem} from "@/types/gd-skill-data-response";

const RANK_WIDTH = 20;
const TABULAR_NUMS = {fontVariant: ["tabular-nums" as const]};

type GdSkillListItemProps = {
    item: GdMusicSkillItem;
    index: number;
};

function GdSkillListItem({item, index}: GdSkillListItemProps) {
    const theme = useTheme();
    const {type} = item.difficulty;

    return (
        <ListRow style={{flexDirection: "row", alignItems: "center", gap: 12}}>
            <Text className="font-mono text-[13px] leading-5 text-right" style={{width: RANK_WIDTH, color: theme.icon}}>
                {index + 1}
            </Text>
            <GdDifficultyTile difficulty={item.difficulty}/>
            <View className="flex-1 min-w-0" style={{gap: 2}}>
                <Text className="font-semibold text-[15px] leading-5" numberOfLines={1}>{item.title}</Text>
                <View className="flex-row items-center" style={{gap: 8}}>
                    <Text className="font-mono text-[12px] leading-4" style={[TABULAR_NUMS, {color: theme.icon}]}>
                        {formatGdHundredthsValue(item.percentage)}%
                    </Text>
                    {type !== GdDifficultyType.DRUM && (
                        <Text className="font-semibold text-[11px] leading-4" style={{color: theme.icon}}>{type}</Text>
                    )}
                </View>
            </View>
            <Text className="font-mono font-bold text-[16px] leading-5" style={TABULAR_NUMS}>
                {formatGdHundredthsValue(item.skill)}
            </Text>
        </ListRow>
    );
}

export default memo(GdSkillListItem);
