import useIidxPlays from "@/hooks/queries/useIidxPlays";
import IidxPlayRow, {IidxPlayRowSkeleton} from "@/components/iidx/IidxPlayRow";
import PlaysPage from "@/components/shared/layout/PlaysPage";
import {IidxPlay} from "@/types/iidx-play";

export default function Plays() {
    return (
        <PlaysPage<IidxPlay>
            usePlaysQuery={useIidxPlays}
            renderItem={(play) => <IidxPlayRow play={play}/>}
            renderSkeleton={(index) => <IidxPlayRowSkeleton variant={index}/>}
        />
    );
}
