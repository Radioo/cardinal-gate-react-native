import {useEffect} from "react";

interface AppIntroProps {
    onSplashHidden: () => void;
    onFinished: () => void;
}

export default function AppIntro({onSplashHidden, onFinished}: AppIntroProps) {
    useEffect(() => {
        onSplashHidden();
        onFinished();
    }, [onSplashHidden, onFinished]);

    return null;
}
