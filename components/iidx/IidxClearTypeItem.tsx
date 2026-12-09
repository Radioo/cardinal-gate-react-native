import {IidxClearType} from "@/enums/iidx-clear-type";
import {StyleProp, ViewStyle} from "react-native";
import IidxFullComboClearTypeItem from "@/components/iidx/IidxFullComboClearTypeItem";
import LampTag from "@/components/shared/play-row/LampTag";

export const IIDX_CLEAR_TYPE_DATA: Record<IidxClearType, {text: string; color: string}> = {
    [IidxClearType.NO_PLAY]: {text: IidxClearType.NO_PLAY, color: "#7d7d7d"},
    [IidxClearType.FAILED]: {text: IidxClearType.FAILED, color: "#d63636"},
    [IidxClearType.ASSIST_CLEAR]: {text: IidxClearType.ASSIST_CLEAR, color: "#c63bc6"},
    [IidxClearType.EASY_CLEAR]: {text: IidxClearType.EASY_CLEAR, color: "#33b347"},
    [IidxClearType.CLEAR]: {text: IidxClearType.CLEAR, color: "#2dafff"},
    [IidxClearType.HARD_CLEAR]: {text: IidxClearType.HARD_CLEAR, color: "#9aa0a6"},
    [IidxClearType.EX_HARD_CLEAR]: {text: "EXH CLEAR", color: "#e0c020"},
    [IidxClearType.FULL_COMBO]: {text: IidxClearType.FULL_COMBO, color: "#a8c2ff"},
};

type IidxClearTypeProps = {
    clearType: IidxClearType;
    style?: StyleProp<ViewStyle>;
};

export default function IidxClearTypeItem({clearType, style}: IidxClearTypeProps) {
    if (clearType === IidxClearType.FULL_COMBO) {
        return <IidxFullComboClearTypeItem style={style}/>;
    }

    const data = IIDX_CLEAR_TYPE_DATA[clearType] ?? {text: "", color: "#666666"};

    return <LampTag text={data.text} color={data.color} style={style}/>;
}
