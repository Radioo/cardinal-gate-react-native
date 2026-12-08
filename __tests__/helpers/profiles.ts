import {useProfileStore} from '@/store/profiles';
import {Profile} from '@/types/profile';
import {EnvironmentId} from '@/constants/environments';

export function makeProfile(environmentId: EnvironmentId = 'dev', accountId = 1, username = 'tester'): Profile {
    return {id: `${environmentId}_${accountId}`, environmentId, accountId, username};
}

/** Puts the real profile store into a known state (AsyncStorage is mocked in setup). */
export function setProfiles(profiles: Profile[], activeProfileId: string | null = profiles[0]?.id ?? null): void {
    useProfileStore.setState({profiles, activeProfileId});
}

export function clearProfiles(): void {
    useProfileStore.setState({profiles: [], activeProfileId: null});
}
