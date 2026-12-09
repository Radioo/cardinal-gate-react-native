import {SdvxClearType} from "@/enums/sdvx-clear-type";
import {StyleProp, ViewStyle} from "react-native";
import SdvxPerfectUltimateChainItem from "@/components/sdvx/SdvxPerfectUltimateChainItem";
import LampTag from "@/components/shared/play-row/LampTag";

export const SDVX_CLEAR_TYPE_DATA: Record<SdvxClearType, { text: string; color: string }> = {
    [SdvxClearType.NO_PLAY]: {text: "NO PLAY", color: "#7d7d7d"},
    [SdvxClearType.PLAYED]: {text: "PLAYED", color: "#7d7d7d"},
    [SdvxClearType.CLEAR]: {text: "CLEAR", color: "#39c44d"},
    [SdvxClearType.EXCESSIVE_CLEAR]: {text: "EXC CLEAR", color: "#a040dc"},
    [SdvxClearType.MAXXIVE_CLEAR]: {text: "MAXXIVE", color: "#c0c0c0"},
    [SdvxClearType.ULTIMATE_CHAIN]: {text: "ULT CHAIN", color: "#d33046"},
    [SdvxClearType.PERFECT_ULTIMATE_CHAIN]: {text: "PUC", color: "#d4c500"},
};

type SdvxClearTypeItemProps = {
    clearType: SdvxClearType;
    style?: StyleProp<ViewStyle>;
}

export default function SdvxClearTypeItem({clearType, style}: SdvxClearTypeItemProps) {
    if (clearType === SdvxClearType.PERFECT_ULTIMATE_CHAIN) {
        return <SdvxPerfectUltimateChainItem style={style}/>;
    }

    const data = SDVX_CLEAR_TYPE_DATA[clearType] ?? {text: "", color: "#666666"};

    return <LampTag text={data.text} color={data.color} style={style}/>;
}
