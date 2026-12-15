import {useEffect} from "react";
import {Redirect, useLocalSearchParams} from "expo-router";
import useActiveProfile from "@/hooks/useActiveProfile";
import useProfiles from "@/hooks/useProfiles";
import {switchProfile} from "@/services/profiles";

export default function OpenIidxPlaysFromWidget() {
    const {account} = useLocalSearchParams<{account?: string}>();
    const activeProfile = useActiveProfile();
    const profiles = useProfiles();
    const isKnownAccount = profiles.some((profile) => profile.id === account);
    const profileToOpen = isKnownAccount && account !== activeProfile?.id ? account : undefined;

    useEffect(() => {
        if (profileToOpen !== undefined) switchProfile(profileToOpen);
    }, [profileToOpen]);

    if (profileToOpen !== undefined) return null;

    return <Redirect href={activeProfile !== null ? "/main/iidx/plays" : "/"}/>;
}
