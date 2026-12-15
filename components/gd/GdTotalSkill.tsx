import {Card} from "@/components/ui/card";
import {Text} from "@/components/ui/text";
import {View} from "react-native";
import useTheme from "@/hooks/useTheme";
import GradientText from "@/components/shared/GradientText";
import {SKILL_GRADIENT_TIERS} from "@/constants/gd-skill-tiers";
import {formatGdHundredthsValue} from "@/services/game";

const NO_DATA_COLOR = "#888888";
const PLATE_COLOR = "#1c1c1c";

type GdTotalSkillProps = {
    name: string;
    skill?: number;
    allMusicSkill?: number;
    selected?: boolean;
}

const getSkillGradient = (value: number | undefined): readonly [string, string, ...string[]] => {
    if (value === undefined) return [NO_DATA_COLOR, NO_DATA_COLOR];
    for (const tier of SKILL_GRADIENT_TIERS) {
        if (value >= tier.threshold) return tier.colors;
    }
    return ["#ffffff", "#ffffff"];
};

export default function GdTotalSkill({name, skill, allMusicSkill, selected = false}: GdTotalSkillProps) {
    const theme = useTheme();
    const allMusicColor = allMusicSkill === undefined ? NO_DATA_COLOR : theme.text;

    return (
        <Card
            className="gap-2 p-2.5 shadow-none"
            style={selected ? {borderColor: theme.primary, backgroundColor: theme.primarySurface} : undefined}
        >
            <Text className="text-[14px] leading-5 font-semibold">{name}</Text>
            <View className="items-center py-1" style={{backgroundColor: PLATE_COLOR}}>
                <GradientText
                    style={{color: NO_DATA_COLOR}}
                    className="text-center text-[28px] leading-9 font-bold"
                    colors={getSkillGradient(skill)}
                    start={{x: 0.5, y: 0.25}}
                    end={{x: 0.5, y: 0.75}}
                >
                    {formatGdHundredthsValue(skill)}
                </GradientText>
            </View>
            <View className="flex-row flex-wrap items-baseline justify-between" style={{columnGap: 8}}>
                <Text className="text-[12px] leading-4" style={{color: theme.icon}}>All music</Text>
                <Text className="font-mono font-semibold text-[13px] leading-4" style={{color: allMusicColor}}>
                    {formatGdHundredthsValue(allMusicSkill)}
                </Text>
            </View>
        </Card>
    );
}
