import {create} from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {persist, createJSONStorage} from "zustand/middleware";

export type Appearance = "system" | "light" | "dark";

interface ThemeStore {
    appearance: Appearance;
    setAppearance: (appearance: Appearance) => void;
    primaryColor: string;
    setPrimaryColor: (color: string) => void;
}

export const useThemeStore = create<ThemeStore>()(
    persist(
        (set) => ({
            appearance: "system",
            setAppearance: (appearance) => set({appearance}),
            primaryColor: "#f28b28",
            setPrimaryColor: (color) => set({primaryColor: color}),
        }),
        {
            name: "theme-storage",
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);

