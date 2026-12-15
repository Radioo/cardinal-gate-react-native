import {Platform, useWindowDimensions} from "react-native";
import {DESKTOP_BREAKPOINT, SIDEBAR_WIDTH, TABLET_MIN_SIDE} from "@/constants/layout";

export default function useDesktopLayout() {
    const {width, height} = useWindowDimensions();
    const isDesktop = Platform.OS === "web" && width >= DESKTOP_BREAKPOINT;
    const isLargeScreen = isDesktop || Math.min(width, height) >= TABLET_MIN_SIDE;

    return {isDesktop, isLargeScreen, contentWidth: isDesktop ? width - SIDEBAR_WIDTH : width};
}
