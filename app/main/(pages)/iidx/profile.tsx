import useIidxProfile from "@/hooks/queries/useIidxProfile";
import ProfileHeader from "@/components/shared/ProfileHeader";
import StatGrid from "@/components/shared/StatGrid";
import ProfileLayout from "@/components/shared/layout/ProfileLayout";
import {Series} from "@/enums/series";
import {formatArcadeId} from "@/services/game";
import {formatCount} from "@/lib/format-count";

export default function Profile() {
    const query = useIidxProfile();

    return (
        <ProfileLayout query={query}>
            {(data) => (
                <>
                    <ProfileHeader series={Series.IIDX} name={`DJ ${data.dj_name}`} arcadeId={formatArcadeId(data.iidx_id)}/>
                    <StatGrid stats={[
                        {label: "SP class", value: String(data.sp_class)},
                        {label: "DP class", value: String(data.dp_class)},
                        {label: "SP plays", value: formatCount(data.sp_play_count)},
                        {label: "DP plays", value: formatCount(data.dp_play_count)},
                        {label: "Keys pressed", value: formatCount(data.key_count)},
                        {label: "Scratches", value: formatCount(data.scratch_count)},
                    ]}/>
                </>
            )}
        </ProfileLayout>
    )
}
