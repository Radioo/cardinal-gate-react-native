import {createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState} from "react";
import {Platform, Pressable, StyleSheet, Text, View} from "react-native";
import ReanimatedDrawerLayout, {
    DrawerLayoutMethods,
    DrawerLockMode,
    DrawerPosition,
    DrawerType,
} from "react-native-gesture-handler/ReanimatedDrawerLayout";
import {router, usePathname} from "expo-router";
import type {Href} from "expo-router";
import {SafeAreaView} from "react-native-safe-area-context";
import {ArrowLeftRight, House, LogOut, Menu, Settings} from "lucide-react-native";
import useDesktopLayout from "@/hooks/useDesktopLayout";
import useTheme from "@/hooks/useTheme";
import useUserData from "@/hooks/queries/useUserData";
import useActiveProfile from "@/hooks/useActiveProfile";
import SeriesIcon from "@/components/shared/SeriesIcon";
import {SUPPORTED_GAMES} from "@/constants/games";
import {SIDEBAR_WIDTH} from "@/constants/layout";
import {getEnvironment} from "@/constants/environments";
import {removeProfile, syncProfileUsername} from "@/services/profiles";
import {displayMessage} from "@/lib/notifications";
import {MessageSeverity} from "@/enums/message-severity";
import {getDividerColor, hexToRgba} from "@/lib/color-utils";
import ConfirmModal from "@/components/shared/modal/ConfirmModal";

const PAGE_ARRIVAL_TIMEOUT_MS = 500;

type Item = ({href: Href; onPress?: never} | {href?: never; onPress: () => void}) & {
    title: string;
    icon: (color: string) => ReactNode;
    matchPrefix?: string;
    visible?: boolean;
};

type DrawerActions = {
    openDrawer: () => void;
    closeDrawer: () => void;
};

const DrawerActionsContext = createContext<DrawerActions | null>(null);

export function useDrawerActions(): DrawerActions {
    const ctx = useContext(DrawerActionsContext);
    if (!ctx) throw new Error("useDrawerActions must be used within DrawerMenu");
    return ctx;
}

export function HamburgerButton() {
    const {openDrawer} = useDrawerActions();
    const {isDesktop} = useDesktopLayout();
    const theme = useTheme();

    if (isDesktop) return <View style={styles.headerSpacer}/>;

    return (
        <Pressable onPress={openDrawer} hitSlop={12} style={styles.hamburger}>
            <Menu size={24} color={theme.text}/>
        </Pressable>
    );
}

function DrawerContent({onNavigate, onLogout}: {onNavigate: (href: Href) => void; onLogout: () => void}) {
    const {data} = useUserData();
    const theme = useTheme();
    const pathname = usePathname();
    const activeProfile = useActiveProfile();

    useEffect(() => {
        if (activeProfile && data?.username) syncProfileUsername(activeProfile.id, data.username);
    }, [activeProfile, data?.username]);

    const items: Item[] = [
        {href: "/main/home", matchPrefix: "/main/home", title: "Home", icon: (c) => <House size={24} color={c}/>},
        ...SUPPORTED_GAMES.map(({series, title, href, matchPrefix}) => ({
            href,
            matchPrefix,
            title,
            icon: (c: string) => <SeriesIcon series={series} size={24} color={c}/>,
            visible: !!data?.profiles[series],
        })),
        {href: "/main/settings", matchPrefix: "/main/settings", title: "Settings", icon: (c) => <Settings size={24} color={c}/>},
        {href: "/profiles", title: "Switch account", icon: (c) => <ArrowLeftRight size={24} color={c}/>},
        {onPress: onLogout, title: "Logout", icon: (c) => <LogOut size={24} color={c}/>},
    ];

    return (
        <SafeAreaView style={[styles.drawerRoot, {backgroundColor: theme.background}]}>
            {activeProfile && (
                <View style={[styles.drawerHeader, {borderColor: hexToRgba(theme.primary, 0.4)}]}>
                    <Text style={[styles.drawerHeaderName, {color: theme.text}]} numberOfLines={1}>{activeProfile.username}</Text>
                    <Text style={[styles.drawerHeaderEnv, {color: hexToRgba(theme.text, 0.6)}]}>
                        {getEnvironment(activeProfile.environmentId)?.name}
                    </Text>
                </View>
            )}
            <View style={styles.drawerList}>
                {items.filter(i => i.visible !== false).map(item => {
                    const active = item.matchPrefix !== undefined && (pathname === item.matchPrefix || pathname.startsWith(item.matchPrefix + "/"));
                    const color = active ? theme.primary : theme.text;
                    return (
                        <Pressable
                            key={item.title}
                            onPress={item.onPress ?? (() => onNavigate(item.href))}
                            android_ripple={{color: "rgba(127,127,127,0.15)"}}
                            style={styles.drawerItem}
                        >
                            <View style={styles.drawerItemIcon}>{item.icon(color)}</View>
                            <Text style={[styles.drawerItemText, {color, fontWeight: active ? "600" : "400"}]}>
                                {item.title}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </SafeAreaView>
    );
}

export default function DrawerMenu({children}: {children: ReactNode}) {
    const ref = useRef<DrawerLayoutMethods>(null);
    const theme = useTheme();
    const {isDesktop} = useDesktopLayout();

    const actions = useMemo<DrawerActions>(() => ({
        openDrawer: () => ref.current?.openDrawer(),
        closeDrawer: () => ref.current?.closeDrawer(),
    }), []);

    const pathname = usePathname();
    const arrivalTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const [drawerShown, setDrawerShown] = useState(false);
    const [confirmingLogout, setConfirmingLogout] = useState(false);
    const activeProfile = useActiveProfile();

    useEffect(() => {
        if (isDesktop) actions.closeDrawer();
    }, [isDesktop, actions]);

    const stopWaitingForPage = useCallback(() => {
        const wasWaiting = arrivalTimer.current !== undefined;
        clearTimeout(arrivalTimer.current);
        arrivalTimer.current = undefined;
        return wasWaiting;
    }, []);

    useEffect(() => {
        if (stopWaitingForPage()) requestAnimationFrame(() => requestAnimationFrame(actions.closeDrawer));
    }, [pathname, actions, stopWaitingForPage]);

    useEffect(() => () => {
        stopWaitingForPage();
    }, [stopWaitingForPage]);

    const handleNavigate = (href: Href) => {
        stopWaitingForPage();
        if (href === pathname) {
            actions.closeDrawer();
            return;
        }
        if (!isDesktop) {
            arrivalTimer.current = setTimeout(() => {
                stopWaitingForPage();
                actions.closeDrawer();
            }, PAGE_ARRIVAL_TIMEOUT_MS);
        }
        router.replace(href);
    };

    const handleLogout = () => {
        actions.closeDrawer();
        setConfirmingLogout(true);
    };

    const confirmLogout = async () => {
        setConfirmingLogout(false);
        if (!activeProfile) return;
        try {
            await removeProfile(activeProfile.id);
        } catch (error) {
            displayMessage(MessageSeverity.ERROR, error instanceof Error ? error.message : "Failed to log out");
        }
    };

    const menu = <DrawerContent onNavigate={handleNavigate} onLogout={handleLogout}/>;

    return (
        <DrawerActionsContext.Provider value={actions}>
            <View style={styles.root}>
                {isDesktop && (
                    <View testID="desktop-sidebar" style={[styles.sidebar, {borderColor: getDividerColor(theme.text, theme.scheme === "dark")}]}>
                        {menu}
                    </View>
                )}
                <View style={styles.content}>
                    <ReanimatedDrawerLayout
                        ref={ref}
                        renderNavigationView={() => (isDesktop ? null : menu)}
                        drawerLockMode={isDesktop ? DrawerLockMode.LOCKED_CLOSED : DrawerLockMode.UNLOCKED}
                        drawerPosition={DrawerPosition.LEFT}
                        drawerType={DrawerType.FRONT}
                        drawerWidth={280}
                        drawerBackgroundColor={theme.background}
                        edgeWidth={40}
                        onDrawerStateChanged={(_state, willShow) => {
                            if (Platform.OS === "web") setDrawerShown(willShow);
                        }}
                    >
                        {children}
                        {Platform.OS === "web" && drawerShown && <View testID="drawer-click-blocker" style={styles.clickBlocker}/>}
                    </ReanimatedDrawerLayout>
                </View>
            </View>
            <ConfirmModal
                visible={confirmingLogout}
                title="Log out?"
                message={activeProfile
                    ? `${activeProfile.username} will be removed from this device. You'll need to sign in again to use it.`
                    : "You'll need to sign in again."}
                confirmLabel="Log out"
                destructive
                onConfirm={confirmLogout}
                onCancel={() => setConfirmingLogout(false)}
            />
        </DrawerActionsContext.Provider>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        flexDirection: "row",
    },
    sidebar: {
        width: SIDEBAR_WIDTH,
        borderRightWidth: 1,
    },
    content: {
        flex: 1,
    },
    clickBlocker: {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
    },
    headerSpacer: {
        width: 12,
    },
    hamburger: {
        paddingHorizontal: 12,
    },
    drawerRoot: {
        flex: 1,
    },
    drawerHeader: {
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderBottomWidth: 1,
    },
    drawerHeaderName: {
        fontSize: 16,
        fontWeight: "600",
    },
    drawerHeaderEnv: {
        fontSize: 14,
    },
    drawerList: {
        paddingVertical: 8,
    },
    drawerItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 14,
    },
    drawerItemIcon: {
        width: 24,
        height: 24,
        marginRight: 16,
        alignItems: "center",
        justifyContent: "center",
    },
    drawerItemText: {
        fontSize: 16,
    },
});
