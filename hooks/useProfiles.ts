import {useMemo} from "react";
import {useProfileStore} from "@/store/profiles";
import {getEnvironment} from "@/constants/environments";
import {Profile} from "@/types/profile";

export default function useProfiles(): Profile[] {
    const profiles = useProfileStore((state) => state.profiles);
    return useMemo(() => profiles.filter((p) => getEnvironment(p.environmentId) !== undefined), [profiles]);
}
