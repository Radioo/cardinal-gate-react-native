import {useEffect} from "react";
import {Appearance} from "react-native";
import {useThemeStore} from "@/store/theme";

export default function useApplyAppearance() {
    const appearance = useThemeStore(state => state.appearance);

    useEffect(() => {
        Appearance.setColorScheme(appearance === "system" ? "auto" : appearance);
    }, [appearance]);
}
