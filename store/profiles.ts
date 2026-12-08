import {create} from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {createJSONStorage, persist} from "zustand/middleware";
import {Profile} from "@/types/profile";

interface ProfileStore {
    profiles: Profile[];
    activeProfileId: string | null;
    upsertProfile: (profile: Profile) => void;
    removeProfile: (id: string) => void;
    setActiveProfile: (id: string | null) => void;
    setUsername: (id: string, username: string) => void;
}

let lastHydrationError: unknown = null;

export function getProfileHydrationError(): unknown {
    return lastHydrationError;
}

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
            onRehydrateStorage: () => (_state, error) => {
                lastHydrationError = error ?? null;
            },
        },
    ),
);
