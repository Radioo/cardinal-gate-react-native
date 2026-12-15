import {IidxDifficulty} from "@/enums/iidx-difficulty";
import {memo} from "react";
import DifficultyTile from "@/components/shared/play-row/DifficultyTile";
import {IIDX_DIFFICULTY_COLORS, UNKNOWN_IIDX_COLOR} from "@/constants/iidx-colors";

type IidxDifficultyProps = {
    difficulty: IidxDifficulty;
    level: number;
}

const IidxDifficultyItemInner = ({difficulty, level}: IidxDifficultyProps) => (
    <DifficultyTile
        label={difficulty}
        level={String(level)}
        color={IIDX_DIFFICULTY_COLORS[difficulty] ?? UNKNOWN_IIDX_COLOR}
    />
);

export default memo(IidxDifficultyItemInner);
