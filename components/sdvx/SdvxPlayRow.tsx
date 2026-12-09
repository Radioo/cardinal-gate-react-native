import {SdvxPlay} from "@/types/sdvx-play";
import SdvxDifficultyItem from "@/components/sdvx/SdvxDifficultyItem";
import SdvxClearTypeItem from "@/components/sdvx/SdvxClearTypeItem";
import PlayRowShell, {PlayStat} from "@/components/shared/play-row/PlayRowShell";

type SdvxPlayRowProps = {
    play: SdvxPlay;
}

function sdvxStats(play: SdvxPlay): PlayStat[] {
    if (play.ex_score === null || play.ex_score <= 0) {
        return [];
    }
    return [{label: "EX", value: play.ex_score.toLocaleString(), width: 58}];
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
