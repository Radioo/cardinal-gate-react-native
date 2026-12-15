import DifficultyTile from "@/components/shared/play-row/DifficultyTile";
import {GdDifficulty} from "@/enums/gd-difficulty";
import {formatGdHundredthsValue} from "@/services/game";
import {GdDifficultyContainer} from "@/types/gd-difficulty-container";

const DIFFICULTIES: Record<GdDifficulty, {label: string; color: string}> = {
    [GdDifficulty.BASIC]: {label: "BSC", color: "#2f8fc4"},
    [GdDifficulty.ADVANCED]: {label: "ADV", color: "#c79a1e"},
    [GdDifficulty.EXTREME]: {label: "EXT", color: "#d63a3a"},
    [GdDifficulty.MASTER]: {label: "MAS", color: "#b03ac8"},
};

const UNKNOWN_DIFFICULTY = {label: "???", color: "#808080"};

export default function GdDifficultyTile({difficulty}: {difficulty: GdDifficultyContainer}) {
    const {label, color} = DIFFICULTIES[difficulty.difficulty] ?? UNKNOWN_DIFFICULTY;

    return <DifficultyTile label={label} level={formatGdHundredthsValue(difficulty.level)} color={color} minDigits={1}/>;
}
