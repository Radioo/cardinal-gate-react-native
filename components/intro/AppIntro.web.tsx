import {useEffect} from "react";

interface AppIntroProps {
    onSplashHidden: () => void;
}

export default function AppIntro({onSplashHidden}: AppIntroProps) {
    useEffect(onSplashHidden, [onSplashHidden]);

    return null;
}
