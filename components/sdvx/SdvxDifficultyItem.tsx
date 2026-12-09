import {SdvxDifficulty} from "@/enums/sdvx-difficulty";
import {memo} from "react";
import DifficultyTile from "@/components/shared/play-row/DifficultyTile";
import {formatSdvxLevel} from "@/lib/sdvx-level";

type SdvxDifficultyProps = {
    difficulty: SdvxDifficulty;
    level: number;
}

const UNKNOWN_DIFFICULTY_COLOR = "#666666";

const DIFFICULTY_COLORS: Record<SdvxDifficulty, string> = {
    [SdvxDifficulty.NOVICE]: "#8666be",
    [SdvxDifficulty.ADVANCED]: "#d4b500",
    [SdvxDifficulty.EXHAUST]: "#e23030",
    [SdvxDifficulty.INFINITE]: "#cc33cc",
    [SdvxDifficulty.GRAVITY]: "#f57c1c",
    [SdvxDifficulty.HEAVENLY]: "#31a0ff",
    [SdvxDifficulty.VIVID]: "#f0269e",
    [SdvxDifficulty.EXCEED]: "#3b71ff",
    [SdvxDifficulty.MAXIMUM]: "#99aacc",
};

const SdvxDifficultyItemInner = ({difficulty, level}: SdvxDifficultyProps) => (
    <DifficultyTile
        label={difficulty}
        level={formatSdvxLevel(level)}
        color={DIFFICULTY_COLORS[difficulty] ?? UNKNOWN_DIFFICULTY_COLOR}
    />
);

export default memo(SdvxDifficultyItemInner);
