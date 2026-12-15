import {useContext} from "react";
import {Platform} from "react-native";
import {SafeAreaInsetsContext} from "react-native-safe-area-context";

export default function useTabScreenInsets(): {top: number; bottom: number} {
    const insets = useContext(SafeAreaInsetsContext);
    if (Platform.OS !== "ios" || insets === null) return {top: 0, bottom: 0};
    return {top: insets.top, bottom: insets.bottom};
}
