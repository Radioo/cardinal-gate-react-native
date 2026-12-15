import "../../global.css";

import {useEffect, useState} from "react";
import {Pressable, ScrollView, View} from "react-native";
import {SafeAreaProvider, SafeAreaView} from "react-native-safe-area-context";
import {StatusBar} from "expo-status-bar";
import {Check} from "lucide-react-native";
import {WidgetConfigurationScreenProps} from "react-native-android-widget";
import {Text} from "@/components/ui/text";
import {getEnvironment} from "@/constants/environments";
import useApplyAppearance from "@/hooks/useApplyAppearance";
import usePrimaryColorVars from "@/hooks/usePrimaryColorVars";
import useTheme from "@/hooks/useTheme";
import {hexToRgba} from "@/lib/color-utils";
import {ACTIVE_ACCOUNT_OPTION} from "@/lib/iidx-widget-data";
import {drawIidxWidget, getWidgetAccount, refreshIidxWidget, saveWidgetAccount} from "@/services/iidx-widget.android";
import {getProfiles, initProfiles} from "@/services/profiles";
import {Profile} from "@/types/profile";

type Loaded = {profiles: Profile[]; chosen: string};

export default function AndroidWidgetAccountScreen({widgetInfo, renderWidget, setResult}: WidgetConfigurationScreenProps) {
    const theme = useTheme();
    const primaryColorVars = usePrimaryColorVars();
    const [loaded, setLoaded] = useState<Loaded | null>(null);
    const [hasFailed, setHasFailed] = useState(false);
    useApplyAppearance();

    const {widgetId} = widgetInfo;
    useEffect(() => {
        initProfiles()
            .then(() => getWidgetAccount(widgetId))
            .then((chosen) => setLoaded({profiles: getProfiles(), chosen}))
            .catch(() => setHasFailed(true));
    }, [widgetId]);

    const choose = async (account: string) => {
        try {
            await saveWidgetAccount(widgetId, account);
            renderWidget(await drawIidxWidget(widgetInfo));
            setResult("ok");
        } catch {
            setHasFailed(true);
            return;
        }
        refreshIidxWidget().catch(() => undefined);
    };

    const option = (value: string, name: string, detail: string) => {
        const isChosen = value === loaded?.chosen;
        return (
            <Pressable
                key={value}
                onPress={() => choose(value)}
                className={`flex-row items-center gap-2.5 border p-2.5 ${isChosen ? "border-primary" : "border-border"}`}
                style={{backgroundColor: isChosen ? hexToRgba(theme.primary, 0.12) : theme.background}}
                accessibilityRole="radio"
                accessibilityState={{checked: isChosen}}
                accessibilityLabel={`${name}, ${detail}`}
            >
                <View className="flex-1">
                    <Text className="text-base font-bold">{name}</Text>
                    <Text className="text-sm" style={{color: hexToRgba(theme.text, 0.6)}}>{detail}</Text>
                </View>
                {isChosen && <Check size={20} color={theme.primary}/>}
            </Pressable>
        );
    };

    return (
        <SafeAreaProvider>
            <SafeAreaView style={[{flex: 1, backgroundColor: theme.background}, primaryColorVars]}>
                <StatusBar style="auto"/>
                <ScrollView contentContainerClassName="flex-grow justify-center items-center py-10">
                    <View className="w-full max-w-[440px] gap-2.5 px-5">
                        <Text className="mb-2.5 text-center text-xl font-bold">Show plays from</Text>
                        {hasFailed && <Text className="text-center">Something went wrong. Go back and try again.</Text>}
                        {loaded && option(ACTIVE_ACCOUNT_OPTION.value, ACTIVE_ACCOUNT_OPTION.name, "Follows the account you use in the app")}
                        {loaded?.profiles.map((profile) => option(
                            profile.id,
                            profile.username,
                            getEnvironment(profile.environmentId)?.name ?? profile.environmentId,
                        ))}
                    </View>
                </ScrollView>
            </SafeAreaView>
        </SafeAreaProvider>
    );
}
