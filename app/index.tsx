import {Redirect} from "expo-router";
import useActiveProfile from "@/hooks/useActiveProfile";
import useProfiles from "@/hooks/useProfiles";

export default function Root() {
    const activeProfile = useActiveProfile();
    const profiles = useProfiles();

    if (activeProfile !== null) {
        return <Redirect href="/main/home" />;
    }

    if (profiles.length > 0) {
        return <Redirect href="/profiles" />;
    }

    return <Redirect href="/login" />;
}
