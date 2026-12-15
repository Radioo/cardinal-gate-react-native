import {useEffect} from "react";
import {colorScheme} from "nativewind";
import {useColorScheme} from "@/hooks/useColorScheme";

export default function useApplyAppearance() {
    const scheme = useColorScheme() === "dark" ? "dark" : "light";

    useEffect(() => {
        colorScheme.set(scheme);
        document.documentElement.style.colorScheme = scheme;
    }, [scheme]);
}
