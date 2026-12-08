import {create} from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {createJSONStorage, persist} from "zustand/middleware";
import {Profile} from "@/types/profile";

interface ProfileStore {
    profiles: Profile[];
    activeProfileId: string | null;
    /** Adds the profile, or replaces the saved one with the same id. */
    upsertProfile: (profile: Profile) => void;
    removeProfile: (id: string) => void;
    setActiveProfile: (id: string | null) => void;
    setUsername: (id: string, username: string) => void;
}

let lastHydrationError: unknown = null;

/** The error from the most recent failed load of saved profiles, if any. */
export function getProfileHydrationError(): unknown {
    return lastHydrationError;
}

/**
 * Raw persisted state. Go through services/profiles for anything that also
 * touches tokens or the query cache.
 */
export const useProfileStore = create<ProfileStore>()(
    persist(
        (set) => ({
            profiles: [],
            activeProfileId: null,
            upsertProfile: (profile) => set((state) => ({
                profiles: state.profiles.some((p) => p.id === profile.id)
                    ? state.profiles.map((p) => p.id === profile.id ? profile : p)
                    : [...state.profiles, profile],
            })),
            removeProfile: (id) => set((state) => ({
                profiles: state.profiles.filter((p) => p.id !== id),
                activeProfileId: state.activeProfileId === id ? null : state.activeProfileId,
            })),
            setActiveProfile: (id) => set({activeProfileId: id}),
            setUsername: (id, username) => set((state) => ({
                profiles: state.profiles.map((p) => p.id === id ? {...p, username} : p),
            })),
        }),
        {
            name: "profile-storage",
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({profiles: state.profiles, activeProfileId: state.activeProfileId}),
            // zustand doesn't fire onFinishHydration when loading fails, so
            // keep the error for services/profiles to report.
            onRehydrateStorage: () => (_state, error) => {
                lastHydrationError = error ?? null;
            },
        },
    ),
);
