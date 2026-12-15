import {IidxClearType} from "@/enums/iidx-clear-type";
import {StyleProp, ViewStyle} from "react-native";
import IidxFullComboClearTypeItem from "@/components/iidx/IidxFullComboClearTypeItem";
import LampTag from "@/components/shared/play-row/LampTag";
import {IIDX_CLEAR_TYPE_DATA, UNKNOWN_IIDX_COLOR} from "@/constants/iidx-colors";

type IidxClearTypeProps = {
    clearType: IidxClearType;
    style?: StyleProp<ViewStyle>;
};

export default function IidxClearTypeItem({clearType, style}: IidxClearTypeProps) {
    if (clearType === IidxClearType.FULL_COMBO) {
        return <IidxFullComboClearTypeItem style={style}/>;
    }

    const data = IIDX_CLEAR_TYPE_DATA[clearType] ?? {text: "", color: UNKNOWN_IIDX_COLOR};

    return <LampTag text={data.text} color={data.color} style={style}/>;
}
