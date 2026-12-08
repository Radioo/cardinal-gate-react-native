import {useThemeStore} from "@/store/theme";
import {useColorScheme} from "@/hooks/useColorScheme";
import {buildPrimaryColorVars} from "@/lib/color-utils";
import {useMemo} from "react";
import {vars} from "nativewind";

export default function usePrimaryColorVars() {
    const {primaryColor} = useThemeStore();
    const isDark = useColorScheme() === "dark";
    return useMemo(
        () => vars(buildPrimaryColorVars(primaryColor, isDark)),
        [primaryColor, isDark],
    );
}
