import {View} from "react-native";
import {NativeTabs} from "expo-router/native-tabs";
import useTheme from "@/hooks/useTheme";
import {hexToRgba} from "@/lib/color-utils";
import GradientBackground from "@/components/shared/GradientBackground";
import {DEFAULT_GAME_TABS, type GameTabLayoutProps} from "./game-tabs";

export default function GameTabLayout({tabs = DEFAULT_GAME_TABS}: GameTabLayoutProps) {
    const theme = useTheme();

    return (
        <View style={{flex: 1, backgroundColor: theme.background}}>
            <GradientBackground />
            <NativeTabs
                tintColor={theme.primary}
                backgroundColor={theme.background}
                indicatorColor={theme.primarySurface}
                rippleColor={hexToRgba(theme.primary, 0.2)}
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
