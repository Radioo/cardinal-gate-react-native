import {useQueryClient} from "@tanstack/react-query";
import GdLatestSkill from "@/components/gd/GdLatestSkill";
import useGdProfile from "@/hooks/queries/useGdProfile";
import ProfileHeader from "@/components/shared/ProfileHeader";
import ProfileLayout from "@/components/shared/layout/ProfileLayout";
import {Series} from "@/enums/series";

export default function Profile() {
    const query = useGdProfile();
    const queryClient = useQueryClient();

    const refreshAll = () => Promise.all([
        query.refetch(),
        queryClient.refetchQueries({queryKey: ["gdSkill"], type: "active"}),
    ]);

    return (
        <ProfileLayout query={query} onRefresh={refreshAll}>
            {({name, games: [latestGame]}) => (
                <>
                    <ProfileHeader series={Series.GD} name={name}/>
                    {latestGame ? <GdLatestSkill game={latestGame}/> : null}
                </>
            )}
        </ProfileLayout>
    )
}
