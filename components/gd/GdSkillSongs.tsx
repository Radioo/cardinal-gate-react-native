import {useMemo, useState} from "react";
import {Text as RNText, View} from "react-native";
import {Route, SceneMap, TabBar, TabBarItem, TabBarProps, TabView} from "react-native-tab-view";
import GdSkillList from "@/components/gd/GdSkillList";
import {Text} from "@/components/ui/text";
import {MAX_CONTENT_WIDTH} from "@/constants/layout";
import useDesktopLayout from "@/hooks/useDesktopLayout";
import useTheme from "@/hooks/useTheme";
import {getDividerColor} from "@/lib/color-utils";
import {GdGameModeData, GdSkillCategory} from "@/types/gd-skill-data-response";

const SIDE_BY_SIDE_MIN_WIDTH = 768;

const CATEGORIES: readonly {key: GdSkillCategory; title: string}[] = [
    {key: "exist", title: "HOT"},
    {key: "new", title: "OTHER"},
];

const routes: Route[] = CATEGORIES.map(({key, title}) => ({key, title}));

type GdSkillSongsProps = {
    songs?: GdGameModeData;
};

function CategoryTabBar(props: TabBarProps<Route>) {
    const theme = useTheme();

    const renderLabel = ({route, focused}: {route: Route; focused: boolean}) => (
        <RNText numberOfLines={1} style={{color: focused ? theme.primary : theme.text, fontWeight: "600", fontSize: 14}}>
            {route.title}
        </RNText>
    );

    return (
        <TabBar
            {...props}
            style={{
                backgroundColor: "transparent",
                elevation: 0,
                shadowOpacity: 0,
                borderBottomWidth: 1,
                borderBottomColor: getDividerColor(theme.text, theme.scheme === "dark"),
            }}
            activeColor={theme.primary}
            inactiveColor={theme.text}
            pressColor={theme.primarySurface}
            indicatorStyle={{backgroundColor: theme.primary}}
            renderTabBarItem={(itemProps) => (
                <TabBarItem {...itemProps} key={itemProps.route.key} label={renderLabel}/>
            )}
        />
    );
}

function SongTabs({songs}: GdSkillSongsProps) {
    const {contentWidth} = useDesktopLayout();
    const [index, setIndex] = useState(0);

    const renderScene = useMemo(() => SceneMap(Object.fromEntries(
        CATEGORIES.map(({key}) => [key, () => <GdSkillList items={songs?.[key] ?? []}/>]),
    )), [songs]);

    return (
        <TabView
            onIndexChange={setIndex}
            navigationState={{index, routes}}
            renderScene={renderScene}
            initialLayout={{width: Math.min(contentWidth, MAX_CONTENT_WIDTH)}}
            renderTabBar={CategoryTabBar}
        />
    );
}

function SongColumns({songs}: GdSkillSongsProps) {
    const theme = useTheme();
    const dividerColor = getDividerColor(theme.text, theme.scheme === "dark");

    return (
        <View className="flex-1 flex-row gap-2 px-2.5">
            {CATEGORIES.map(({key, title}) => (
                <View key={key} testID={`skill-column-${title}`} className="flex-1 min-w-0">
                    <View className="px-4 py-2.5 border-b" style={{borderColor: dividerColor}}>
                        <Text className="font-semibold text-[14px] leading-5" accessibilityRole="header">{title}</Text>
                    </View>
                    <GdSkillList items={songs?.[key] ?? []}/>
                </View>
            ))}
        </View>
    );
}

export default function GdSkillSongs({songs}: GdSkillSongsProps) {
    const {contentWidth} = useDesktopLayout();

    return contentWidth >= SIDE_BY_SIDE_MIN_WIDTH ? <SongColumns songs={songs}/> : <SongTabs songs={songs}/>;
}
