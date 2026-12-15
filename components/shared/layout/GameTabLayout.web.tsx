import {Tabs} from "expo-router";
import useDesktopLayout from "@/hooks/useDesktopLayout";
import useTheme from "@/hooks/useTheme";
import {TAB_BAR_LABEL_STYLE} from "@/constants/styles";
import GradientBackground from "@/components/shared/GradientBackground";
import {View} from "react-native";
import {DEFAULT_GAME_TABS, type GameTabLayoutProps} from "./game-tabs";

const DESKTOP_TAB_ITEM_STYLE = {flexGrow: 0, flexShrink: 0, flexBasis: 140};
const DESKTOP_TAB_LABEL_STYLE = {fontSize: 14, lineHeight: 18};

export default function GameTabLayout({tabs = DEFAULT_GAME_TABS}: GameTabLayoutProps) {
    const theme = useTheme();
    const {isDesktop} = useDesktopLayout();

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
                tabBarPosition: isDesktop ? "top" : "bottom",
                tabBarItemStyle: isDesktop ? DESKTOP_TAB_ITEM_STYLE : undefined,
                tabBarLabelStyle: isDesktop ? DESKTOP_TAB_LABEL_STYLE : TAB_BAR_LABEL_STYLE,
            }}
        >
            {tabs.map(tab => (
                <Tabs.Screen key={tab.name} name={tab.name} options={{
                    title: tab.title,
                    tabBarIcon: ({color}) => tab.icon(color as string)
                }}/>
            ))}
        </Tabs>
    )
}
