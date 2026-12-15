import {Pressable, View} from "react-native";
import GdTotalSkill from "@/components/gd/GdTotalSkill";
import {GdGameMode} from "@/enums/gd-game-mode";
import {formatGdHundredthsValue} from "@/services/game";
import {webStyle} from "@/lib/web-style";
import {GdSkillDataResponse} from "@/types/gd-skill-data-response";

const PRESSED_OPACITY = 0.6;

const INSTRUMENTS = [
    {mode: GdGameMode.DRUM_MANIA, name: "Drum", emoji: "🥁"},
    {mode: GdGameMode.GUITAR_FREAKS, name: "Guitar", emoji: "🎸"},
];

type GdSkillTotalsProps = {
    data: GdSkillDataResponse;
    selectedMode?: GdGameMode;
    onSelectMode?: (mode: GdGameMode) => void;
};

export default function GdSkillTotals({data, selectedMode, onSelectMode}: GdSkillTotalsProps) {
    return (
        <View className="flex-row gap-2" accessibilityRole={onSelectMode ? "radiogroup" : undefined} accessibilityLabel={onSelectMode ? "Instrument" : undefined}>
            {INSTRUMENTS.map(({mode, name, emoji}) => {
                const totals = data.skill_data[mode];
                const selected = mode === selectedMode;
                const card = (
                    <GdTotalSkill
                        name={`${emoji} ${name}`}
                        skill={totals?.skill}
                        allMusicSkill={totals?.all_music_skill}
                        selected={selected}
                    />
                );

                if (!onSelectMode) return <View key={mode} className="flex-1">{card}</View>;

                return (
                    <Pressable
                        key={mode}
                        className="flex-1"
                        accessibilityRole="radio"
                        accessibilityLabel={`${name}, skill ${formatGdHundredthsValue(totals?.skill)}`}
                        accessibilityState={{checked: selected}}
                        aria-checked={selected}
                        onPress={() => onSelectMode(mode)}
                        style={({pressed}) => [webStyle({cursor: "pointer"}), pressed && {opacity: PRESSED_OPACITY}]}
                    >
                        {card}
                    </Pressable>
                );
            })}
        </View>
    );
}
