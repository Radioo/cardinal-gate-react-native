import {useEffect} from "react";
import {Appearance} from "react-native";
import {useThemeStore} from "@/store/theme";

export default function useApplyAppearance(enabled = true) {
    const appearance = useThemeStore(state => state.appearance);

    useEffect(() => {
        if (!enabled) {
            return;
        }
        Appearance.setColorScheme(appearance === "system" ? "auto" : appearance);
    }, [appearance, enabled]);
}
