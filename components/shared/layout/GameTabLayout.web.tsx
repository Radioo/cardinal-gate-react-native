import {Tabs} from "expo-router";
import useTheme from "@/hooks/useTheme";
import {TAB_BAR_LABEL_STYLE} from "@/constants/styles";
import GradientBackground from "@/components/shared/GradientBackground";
import {View} from "react-native";
import {DEFAULT_GAME_TABS, type GameTabLayoutProps} from "./game-tabs";

/** Web keeps the app's own tab bar; iOS and Android use native tabs (GameTabLayout.tsx). */
export default function GameTabLayout({tabs = DEFAULT_GAME_TABS}: GameTabLayoutProps) {
    const theme = useTheme();

    return (
        <Tabs
            screenLayout={({children}) => (
                <View style={{flex: 1, backgroundColor: theme.background}}>
                    <GradientBackground />
                    {children}
                </View>
            )}
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: theme.primary,
                tabBarLabelStyle: TAB_BAR_LABEL_STYLE,
            }}
        >
            {tabs.map(tab => (
                <Tabs.Screen key={tab.name} name={tab.name} options={{
                    title: tab.title,
                    // Tab bar colours here are plain strings (theme values), never PlatformColor.
                    tabBarIcon: ({color}) => tab.icon(color as string)
                }}/>
            ))}
        </Tabs>
    )
}
