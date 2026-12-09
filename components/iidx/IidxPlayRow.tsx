import {IidxPlay} from "@/types/iidx-play";
import {Pressable} from "react-native";
import useTheme from "@/hooks/useTheme";
import IidxClearTypeItem from "@/components/iidx/IidxClearTypeItem";
import {Camera} from "lucide-react-native";
import {useState} from "react";
import ShareImageModal from "@/components/shared/modal/ShareImageModal";
import PlayRowShell, {PlayStat} from "@/components/shared/play-row/PlayRowShell";
import IidxDifficultyItem from "@/components/iidx/IidxDifficultyItem";
import {getIidxChartScreenshotUrl} from "@/services/game";
import {webStyle} from "@/lib/web-style";

type IidxPlayRowProps = {
    play: IidxPlay;
}

const TOUCH_TARGET = 44;

function iidxStats(play: IidxPlay): PlayStat[] {
    return [
        {label: "PG", value: play.perfect_count.toLocaleString(), width: 58},
        {label: "GR", value: play.great_count.toLocaleString(), width: 54},
        {label: "BP", value: play.miss_count !== null ? play.miss_count.toLocaleString() : "—", width: 44},
    ];
}

export default function IidxPlayRow({play}: IidxPlayRowProps) {
    const theme = useTheme();
    const [modalVisible, setModalVisible] = useState(false);

    return (
        <>
            <PlayRowShell
                difficulty={<IidxDifficultyItem difficulty={play.difficulty} level={play.level}/>}
                title={play.title}
                artist={play.artist}
                score={play.ex_score.toLocaleString()}
                grade={play.grade}
                gradeDetail={`${play.percentage.toFixed(2)}%`}
                lamp={<IidxClearTypeItem clearType={play.clear_type}/>}
                stats={iidxStats(play)}
                action={play.has_score_card ? (
                    <Pressable
                        onPress={() => setModalVisible(true)}
                        className="items-center justify-center"
                        style={{
                            width: TOUCH_TARGET,
                            height: TOUCH_TARGET,
                            margin: -12,
                            marginRight: -14,
                            ...webStyle({cursor: "pointer"}),
                        }}
                        accessibilityRole="button"
                        accessibilityLabel="View score card"
                    >
                        <Camera size={16} color={theme.icon}/>
                    </Pressable>
                ) : undefined}
            />
            {play.has_score_card ? (
                <ShareImageModal
                    url={getIidxChartScreenshotUrl(play.id)}
                    visible={modalVisible}
                    onClose={() => setModalVisible(false)}
                />
            ) : null}
        </>
    );
}
