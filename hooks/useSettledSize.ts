import {useCallback, useEffect, useRef, useState} from "react";
import {Keyboard, type LayoutChangeEvent, Platform} from "react-native";

const SETTLE_DELAY_MS = 250;
const NATIVE_BARS_DELAY_MS = 50;

export type Size = {width: number; height: number};

type SettledSizeOptions = {
    coveredHeight?: number;
    paused?: boolean;
};

export default function useSettledSize({coveredHeight = 0, paused = false}: SettledSizeOptions = {}) {
    const [size, setSize] = useState<Size | null>(null);
    const layout = useRef<Size | null>(null);
    const covered = useRef(coveredHeight);
    const isPaused = useRef(paused);
    const keyboardOpen = useRef(false);
    const hasSettled = useRef(false);
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    const settle = useCallback(() => {
        if (isPaused.current || keyboardOpen.current || layout.current === null) return;
        hasSettled.current = true;
        const width = layout.current.width;
        const height = Math.max(0, layout.current.height - covered.current);
        setSize((previous) => previous?.width === width && previous.height === height ? previous : {width, height});
    }, []);

    const settleLater = useCallback(() => {
        clearTimeout(timer.current);
        timer.current = setTimeout(settle, hasSettled.current ? SETTLE_DELAY_MS : NATIVE_BARS_DELAY_MS);
    }, [settle]);

    const onLayout = useCallback(({nativeEvent: {layout: {width, height}}}: LayoutChangeEvent) => {
        if (width <= 0 || height <= 0) return;
        layout.current = {width, height};
        if (!hasSettled.current && Platform.OS === "web") settle();
        else settleLater();
    }, [settle, settleLater]);

    useEffect(() => {
        if (covered.current === coveredHeight && isPaused.current === paused) return;
        covered.current = coveredHeight;
        isPaused.current = paused;
        settleLater();
    }, [coveredHeight, paused, settleLater]);

    useEffect(() => {
        const freeze = () => {
            keyboardOpen.current = true;
        };
        const unfreeze = () => {
            keyboardOpen.current = false;
            settleLater();
        };
        const subscriptions = [
            Keyboard.addListener("keyboardWillShow", freeze),
            Keyboard.addListener("keyboardDidShow", freeze),
            Keyboard.addListener("keyboardDidHide", unfreeze),
        ];
        return () => {
            clearTimeout(timer.current);
            subscriptions.forEach((subscription) => subscription.remove());
        };
    }, [settleLater]);

    return {size, onLayout};
}
