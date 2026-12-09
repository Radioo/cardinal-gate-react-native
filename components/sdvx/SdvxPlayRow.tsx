import {SdvxPlay} from "@/types/sdvx-play";
import SdvxDifficultyItem from "@/components/sdvx/SdvxDifficultyItem";
import SdvxClearTypeItem from "@/components/sdvx/SdvxClearTypeItem";
import PlayRowShell, {PlayStat} from "@/components/shared/play-row/PlayRowShell";
import PlayRowSkeleton from "@/components/shared/play-row/PlayRowSkeleton";

type SdvxPlayRowProps = {
    play: SdvxPlay;
}

const EX_STAT_WIDTH = 58;

function sdvxStats(play: SdvxPlay): PlayStat[] {
    if (play.ex_score === null || play.ex_score <= 0) {
        return [];
    }
    return [{label: "EX", value: play.ex_score.toLocaleString(), width: EX_STAT_WIDTH}];
}

export function SdvxPlayRowSkeleton({variant}: {variant: number}) {
    return <PlayRowSkeleton statWidths={[EX_STAT_WIDTH]} variant={variant}/>;
}

export default function SdvxPlayRow({play}: SdvxPlayRowProps) {
    return (
        <PlayRowShell
            difficulty={<SdvxDifficultyItem difficulty={play.difficulty} level={play.level}/>}
            title={play.title}
            artist={play.artist}
            score={play.score.toLocaleString()}
            grade={play.grade}
            lamp={<SdvxClearTypeItem clearType={play.clear_type}/>}
            stats={sdvxStats(play)}
        />
    );
}
