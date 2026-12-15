import {createContext, ReactNode, useContext, useEffect, useMemo, useRef, useState} from "react";
import {Platform, Pressable, StyleSheet, Text, View} from "react-native";
import ReanimatedDrawerLayout, {
    DrawerLayoutMethods,
    DrawerPosition,
    DrawerType,
} from "react-native-gesture-handler/ReanimatedDrawerLayout";
import {router, usePathname} from "expo-router";
import type {Href} from "expo-router";
import {SafeAreaView} from "react-native-safe-area-context";
import {ArrowLeftRight, Disc, Drum, Hexagon, House, LogOut, Menu, Settings} from "lucide-react-native";
import useTheme from "@/hooks/useTheme";
import useUserData from "@/hooks/queries/useUserData";
import useActiveProfile from "@/hooks/useActiveProfile";
import {getEnvironment} from "@/constants/environments";
import {syncProfileUsername} from "@/services/profiles";
import {hexToRgba} from "@/lib/color-utils";
import ConfirmModal from "@/components/shared/modal/ConfirmModal";

type Item = {
    href: Href;
    matchPrefix: string;
    title: string;
    icon: (color: string) => ReactNode;
    visible?: boolean;
    confirmFirst?: boolean;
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
    const theme = useTheme();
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
        {href: "/main/iidx/profile", matchPrefix: "/main/iidx", title: "beatmania IIDX", icon: (c) => <Disc size={24} color={c}/>, visible: !!data?.profiles.iidx},
        {href: "/main/sdvx/profile", matchPrefix: "/main/sdvx", title: "SOUND VOLTEX", icon: (c) => <Hexagon size={24} color={c}/>, visible: !!data?.profiles.sdvx},
        {href: "/main/gd/profile", matchPrefix: "/main/gd", title: "GITADORA", icon: (c) => <Drum size={24} color={c}/>, visible: !!data?.profiles.gd},
        {href: "/main/settings", matchPrefix: "/main/settings", title: "Settings", icon: (c) => <Settings size={24} color={c}/>},
        {href: "/profiles", matchPrefix: "/profiles", title: "Switch account", icon: (c) => <ArrowLeftRight size={24} color={c}/>},
        {href: "/main/logout", matchPrefix: "/main/logout", title: "Logout", icon: (c) => <LogOut size={24} color={c}/>, confirmFirst: true},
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
                    const active = pathname === item.matchPrefix || pathname.startsWith(item.matchPrefix + "/");
                    const color = active ? theme.primary : theme.text;
                    return (
                        <Pressable
                            key={item.matchPrefix}
                            onPress={() => (item.confirmFirst ? onLogout() : onNavigate(item.href))}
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

    const actions = useMemo<DrawerActions>(() => ({
        openDrawer: () => ref.current?.openDrawer(),
        closeDrawer: () => ref.current?.closeDrawer(),
    }), []);

    const [drawerShown, setDrawerShown] = useState(false);
    const [confirmingLogout, setConfirmingLogout] = useState(false);
    const activeProfile = useActiveProfile();

    const handleNavigate = (href: Href) => {
        actions.closeDrawer();
        router.replace(href);
    };

    const handleLogout = () => {
        actions.closeDrawer();
        setConfirmingLogout(true);
    };

    const confirmLogout = () => {
        setConfirmingLogout(false);
        router.replace("/main/logout");
    };

    return (
        <DrawerActionsContext.Provider value={actions}>
            <ReanimatedDrawerLayout
                ref={ref}
                renderNavigationView={() => <DrawerContent onNavigate={handleNavigate} onLogout={handleLogout}/>}
                drawerPosition={DrawerPosition.LEFT}
                drawerType={DrawerType.FRONT}
                drawerWidth={280}
                drawerBackgroundColor={theme.background}
                edgeWidth={40}
                onDrawerStateChanged={(_state, willShow) => setDrawerShown(willShow)}
            >
                {children}
                {Platform.OS === "web" && drawerShown && <View testID="drawer-click-blocker" style={styles.clickBlocker}/>}
            </ReanimatedDrawerLayout>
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
    clickBlocker: {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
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
