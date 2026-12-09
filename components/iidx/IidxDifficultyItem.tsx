import {IidxDifficulty} from "@/enums/iidx-difficulty";
import {memo} from "react";
import DifficultyTile from "@/components/shared/play-row/DifficultyTile";

export type IidxDifficultyProps = {
    difficulty: IidxDifficulty;
    level: number;
}

const DIFFICULTY_COLORS: Record<IidxDifficulty, string> = {
    [IidxDifficulty.SPB]: "#3f9d34",
    [IidxDifficulty.SPN]: "#3a85b8",
    [IidxDifficulty.SPH]: "#c79a1e",
    [IidxDifficulty.SPA]: "#c92626",
    [IidxDifficulty.SPL]: "#9333c9",
    [IidxDifficulty.DPB]: "#3f9d34",
    [IidxDifficulty.DPN]: "#3a85b8",
    [IidxDifficulty.DPH]: "#c79a1e",
    [IidxDifficulty.DPA]: "#c92626",
    [IidxDifficulty.DPL]: "#9333c9",
};

const UNKNOWN_DIFFICULTY_COLOR = "#666666";

const IidxDifficultyItemInner = ({difficulty, level}: IidxDifficultyProps) => (
    <DifficultyTile
        label={difficulty}
        level={String(level)}
        color={DIFFICULTY_COLORS[difficulty] ?? UNKNOWN_DIFFICULTY_COLOR}
    />
);

export default memo(IidxDifficultyItemInner);
