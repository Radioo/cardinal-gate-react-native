import useSdvxProfile from "@/hooks/queries/useSdvxProfile";
import ProfileHeader from "@/components/shared/ProfileHeader";
import StatGrid, {Stat} from "@/components/shared/StatGrid";
import ProfileLayout from "@/components/shared/layout/ProfileLayout";
import {Series} from "@/enums/series";
import {formatArcadeId} from "@/services/game";
import {SdvxProfileResponse} from "@/types/sdvx-profile-response";

function sdvxStats({skill_level, volforce}: SdvxProfileResponse): Stat[] {
    const skillLevel = {label: "Skill Level", value: skill_level};
    if (volforce === null) return [skillLevel];
    return [{label: "VOLFORCE", value: volforce.formattedValue, detail: volforce.name}, skillLevel];
}

export default function Profile() {
    const query = useSdvxProfile();

    return (
        <ProfileLayout query={query}>
            {(data) => (
                <>
                    <ProfileHeader series={Series.SDVX} name={data.name} arcadeId={formatArcadeId(data.id)}/>
                    <StatGrid stats={sdvxStats(data)}/>
                </>
            )}
        </ProfileLayout>
    )
}
