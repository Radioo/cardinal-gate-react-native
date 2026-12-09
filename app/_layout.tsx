import "../global.css";

import {ErrorBoundaryProps, router, Stack, ThemeProvider} from "expo-router";
import {GestureHandlerRootView} from "react-native-gesture-handler";
import Toaster from "@/components/shared/feedback/Toaster";
import {StatusBar} from "expo-status-bar";
import {KeyboardAvoidingView, Platform, View} from "react-native";
import {useColorScheme as useSystemColorScheme} from "@/hooks/useColorScheme";
import {QueryClientProvider} from "@tanstack/react-query";
import {useReactQueryDevTools} from "@dev-plugins/react-query";
import ErrorScreen from "@/components/shared/feedback/ErrorScreen";
import {SafeAreaProvider} from "react-native-safe-area-context";
import {queryClient} from "@/services/query-client";
import {getNavTheme} from "@/lib/theme";
import {useThemeStore} from "@/store/theme";
import {useToastStore} from "@/store/toast";
import {useEffect, useMemo} from "react";
import usePrimaryColorVars from "@/hooks/usePrimaryColorVars";
import {PortalHost} from "@rn-primitives/portal";
import GradientBackground from "@/components/shared/GradientBackground";
import {registerToastHandler} from "@/lib/notifications";
import {registerUnauthorizedHandler} from "@/services/api";
import useProfilesInit from "@/hooks/useProfilesInit";
import FullScreenLoader from "@/components/shared/feedback/FullScreenLoader";
import {colorScheme} from "nativewind";
import {registerMonoFont} from "@/lib/register-mono-font";

registerMonoFont();

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
    return (
        <SafeAreaProvider>
            <ErrorScreen error={error} onRetry={retry}/>
        </SafeAreaProvider>
    );
}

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
    const systemColorScheme = useSystemColorScheme();
    const {primaryColor} = useThemeStore();
    const isDark = systemColorScheme === "dark";
    const dynamicVars = usePrimaryColorVars();
    const profilesInit = useProfilesInit();

    useEffect(() => {
        registerToastHandler(useToastStore.getState().addToast);
        registerUnauthorizedHandler(redirectToStart);
    }, []);

    useEffect(removeWebLoader, []);

    useEffect(() => {
        if (Platform.OS === "web") {
            colorScheme.set(isDark ? "dark" : "light");
        }
    }, [isDark]);

    const navTheme = useMemo(() => getNavTheme(primaryColor, isDark), [primaryColor, isDark]);

    return (
        <QueryClientProvider client={queryClient}>
            <GestureHandlerRootView style={{flex: 1}}>
                <SafeAreaProvider>
                    <View style={[{flex: 1, backgroundColor: isDark ? "#151718" : "#fff"}, dynamicVars]}>
                        <GradientBackground />
                        <ThemeProvider value={navTheme}>
                            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{flex: 1}}>
                                {profilesInit.status === "ready" && <Stack screenOptions={{headerShown: false}}></Stack>}
                                {profilesInit.status === "pending" && <FullScreenLoader/>}
                                {profilesInit.status === "error" && <ErrorScreen error={profilesInit.error} onRetry={profilesInit.retry}/>}
                                <StatusBar style="auto"/>
                            </KeyboardAvoidingView>
                        </ThemeProvider>
                        <Toaster />
                        <PortalHost />
                    </View>
                </SafeAreaProvider>
            </GestureHandlerRootView>
        </QueryClientProvider>
    )
}

