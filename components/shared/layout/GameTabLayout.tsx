import {View} from "react-native";
import {NativeTabs} from "expo-router/native-tabs";
import useTheme from "@/hooks/useTheme";
import {hexToRgba} from "@/lib/color-utils";
import GradientBackground from "@/components/shared/GradientBackground";
import {DEFAULT_GAME_TABS, type GameTabLayoutProps} from "./game-tabs";

/**
 * The system tab bar: Liquid Glass on iOS 26, a Material 3 navigation bar on
 * Android. Web has its own version in GameTabLayout.web.tsx.
 */
export default function GameTabLayout({tabs = DEFAULT_GAME_TABS}: GameTabLayoutProps) {
    const theme = useTheme();

    return (
        <View style={{flex: 1, backgroundColor: theme.background}}>
            {/* Tab screens are transparent so the gradient shows behind them. */}
            <GradientBackground />
            <NativeTabs
                tintColor={theme.primary}
                // Android's Material bar otherwise takes its surface and active-tab pill
                // colours from the system's dynamic palette (often blue). On iOS 26 the
                // system draws the glass bar and ignores these.
                backgroundColor={theme.background}
                indicatorColor={theme.primarySurface}
                rippleColor={hexToRgba(theme.primary, 0.2)}
                // The native tab controller paints the system background behind the
                // screens on iOS unless it is given a colour of its own.
                unstable_nativeProps={{nativeContainerStyle: {backgroundColor: "transparent"}}}
            >
                {tabs.map(tab => (
                    <NativeTabs.Trigger key={tab.name} name={tab.name} contentStyle={{backgroundColor: "transparent"}}>
                        <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
                        <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md} />
                    </NativeTabs.Trigger>
                ))}
            </NativeTabs>
        </View>
    );
}
