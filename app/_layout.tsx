import "../global.css";

import {ErrorBoundaryProps, router, Stack, ThemeProvider} from "expo-router";
import {GestureHandlerRootView} from "react-native-gesture-handler";
import Toaster from "@/components/shared/feedback/Toaster";
import {StatusBar} from "expo-status-bar";
import {KeyboardAvoidingView, Platform, View} from "react-native";
import {useColorScheme} from "@/hooks/useColorScheme";
import {QueryClientProvider} from "@tanstack/react-query";
import {useReactQueryDevTools} from "@dev-plugins/react-query";
import ErrorScreen from "@/components/shared/feedback/ErrorScreen";
import {SafeAreaProvider} from "react-native-safe-area-context";
import {queryClient} from "@/services/query-client";
import {getNavTheme} from "@/lib/theme";
import {useThemeStore} from "@/store/theme";
import {useToastStore} from "@/store/toast";
import {type ReactNode, useCallback, useEffect, useMemo, useState} from "react";
import useApplyAppearance from "@/hooks/useApplyAppearance";
import usePrimaryColorVars from "@/hooks/usePrimaryColorVars";
import {PortalHost} from "@rn-primitives/portal";
import GradientBackground from "@/components/shared/GradientBackground";
import OpaqueScreen from "@/components/shared/layout/OpaqueScreen";
import {registerToastHandler} from "@/lib/notifications";
import {registerUnauthorizedHandler} from "@/services/api";
import useProfilesInit from "@/hooks/useProfilesInit";
import useIidxWidgetSync from "@/hooks/useIidxWidgetSync";
import FullScreenLoader from "@/components/shared/feedback/FullScreenLoader";
import AppIntro from "@/components/intro/AppIntro";
import * as SplashScreen from "expo-splash-screen";
import {registerMonoFont} from "@/lib/register-mono-font";

registerMonoFont();
void SplashScreen.preventAutoHideAsync();

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
    useEffect(() => SplashScreen.hide(), []);

    return (
        <SafeAreaProvider>
            <ErrorScreen error={error} onRetry={retry}/>
        </SafeAreaProvider>
    );
}

const renderOpaqueScreen = ({children}: {children: ReactNode}) => <OpaqueScreen>{children}</OpaqueScreen>;

function redirectToStart() {
    router.replace("/");
}

function removeWebLoader() {
    if (Platform.OS === "web") {
        document.getElementById("loader")?.remove();
    }
}

export default function Layout() {
    useReactQueryDevTools(queryClient);
    const {primaryColor} = useThemeStore();
    const isDark = useColorScheme() === "dark";
    const dynamicVars = usePrimaryColorVars();
    const profilesInit = useProfilesInit();
    const [splashHidden, setSplashHidden] = useState(false);
    const onSplashHidden = useCallback(() => setSplashHidden(true), []);
    const [introFinished, setIntroFinished] = useState(false);
    const onIntroFinished = useCallback(() => setIntroFinished(true), []);
    useIidxWidgetSync(profilesInit.status === "ready" && introFinished);

    useEffect(() => {
        registerToastHandler(useToastStore.getState().addToast);
        registerUnauthorizedHandler(redirectToStart);
    }, []);

    useEffect(removeWebLoader, []);

    useApplyAppearance(splashHidden);

    const navTheme = useMemo(() => getNavTheme(primaryColor, isDark), [primaryColor, isDark]);

    return (
        <QueryClientProvider client={queryClient}>
            <GestureHandlerRootView style={{flex: 1}}>
                <SafeAreaProvider>
                    <View style={[{flex: 1, backgroundColor: isDark ? "#151718" : "#fff"}, dynamicVars]}>
                        <GradientBackground />
                        <ThemeProvider value={navTheme}>
                            <KeyboardAvoidingView testID="keyboard-area" behavior={Platform.OS === "web" ? undefined : "padding"} style={{flex: 1}}>
                                {profilesInit.status === "ready" && <Stack screenOptions={{headerShown: false, statusBarStyle: isDark ? "light" : "dark"}} screenLayout={renderOpaqueScreen}/>}
                                {profilesInit.status === "pending" && <FullScreenLoader/>}
                                {profilesInit.status === "error" && <ErrorScreen error={profilesInit.error} onRetry={profilesInit.retry}/>}
                                <StatusBar style="auto"/>
                            </KeyboardAvoidingView>
                        </ThemeProvider>
                        <Toaster />
                        <PortalHost />
                        <AppIntro status={profilesInit.status} onSplashHidden={onSplashHidden} onFinished={onIntroFinished}/>
                    </View>
                </SafeAreaProvider>
            </GestureHandlerRootView>
        </QueryClientProvider>
    )
}

