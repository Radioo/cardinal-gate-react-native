import {useProfileStore} from "@/store/profiles";
import {getEnvironment} from "@/constants/environments";
import {Profile} from "@/types/profile";

/** The active profile, re-rendering on switch. Null when none is active or its environment isn't in this build. */
export default function useActiveProfile(): Profile | null {
    return useProfileStore((state) => {
        const profile = state.profiles.find((p) => p.id === state.activeProfileId);
        return profile && getEnvironment(profile.environmentId) ? profile : null;
    });
}
