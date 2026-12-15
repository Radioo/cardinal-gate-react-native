import {IidxPlay} from "@/types/iidx-play";
import {Pressable} from "react-native";
import useTheme from "@/hooks/useTheme";
import IidxClearTypeItem from "@/components/iidx/IidxClearTypeItem";
import {Camera} from "lucide-react-native";
import {useState} from "react";
import ShareImageModal from "@/components/shared/modal/ShareImageModal";
import PlayRowShell, {PlayStat} from "@/components/shared/play-row/PlayRowShell";
import PlayRowSkeleton from "@/components/shared/play-row/PlayRowSkeleton";
import IidxDifficultyItem from "@/components/iidx/IidxDifficultyItem";
import {getIidxChartScreenshotUrl} from "@/services/game";
import {webStyle} from "@/lib/web-style";
import {formatCount} from "@/lib/format-count";

type IidxPlayRowProps = {
    play: IidxPlay;
}

const TOUCH_TARGET = 44;
const STAT_WIDTHS = {PG: 58, GR: 54, BP: 44};

function iidxStats(play: IidxPlay): PlayStat[] {
    return [
        {label: "PG", value: formatCount(play.perfect_count), width: STAT_WIDTHS.PG},
        {label: "GR", value: formatCount(play.great_count), width: STAT_WIDTHS.GR},
        {label: "BP", value: play.miss_count !== null ? formatCount(play.miss_count) : "—", width: STAT_WIDTHS.BP},
    ];
}

export function IidxPlayRowSkeleton({variant}: {variant: number}) {
    return <PlayRowSkeleton statWidths={Object.values(STAT_WIDTHS)} variant={variant}/>;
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
                score={formatCount(play.ex_score)}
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
