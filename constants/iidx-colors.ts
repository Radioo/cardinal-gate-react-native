import {IidxClearType} from "@/enums/iidx-clear-type";
import {IidxDifficulty} from "@/enums/iidx-difficulty";

export const IIDX_CLEAR_TYPE_DATA: Record<IidxClearType, {text: string; code: string; color: string}> = {
    [IidxClearType.NO_PLAY]: {text: IidxClearType.NO_PLAY, code: "NP", color: "#7d7d7d"},
    [IidxClearType.FAILED]: {text: IidxClearType.FAILED, code: "F", color: "#d63636"},
    [IidxClearType.ASSIST_CLEAR]: {text: IidxClearType.ASSIST_CLEAR, code: "AC", color: "#c63bc6"},
    [IidxClearType.EASY_CLEAR]: {text: IidxClearType.EASY_CLEAR, code: "EC", color: "#33b347"},
    [IidxClearType.CLEAR]: {text: IidxClearType.CLEAR, code: "NC", color: "#2dafff"},
    [IidxClearType.HARD_CLEAR]: {text: IidxClearType.HARD_CLEAR, code: "HC", color: "#9aa0a6"},
    [IidxClearType.EX_HARD_CLEAR]: {text: "EXH CLEAR", code: "EX", color: "#e0c020"},
    [IidxClearType.FULL_COMBO]: {text: IidxClearType.FULL_COMBO, code: "FC", color: "#a8c2ff"},
};

export const IIDX_DIFFICULTY_COLORS: Record<IidxDifficulty, string> = {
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

export const UNKNOWN_IIDX_COLOR = "#666666";
