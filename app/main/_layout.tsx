import {Redirect, Stack} from "expo-router";
import DrawerMenu, {HamburgerButton} from "@/components/shared/DrawerMenu";
import useActiveProfile from "@/hooks/useActiveProfile";

export default function Layout() {
    const activeProfile = useActiveProfile();

    if (activeProfile === null) {
        return <Redirect href="/"/>;
    }

    return (
        <DrawerMenu>
            <Stack screenOptions={{
                animation: "none",
                headerBackVisible: false,
                headerLeft: () => <HamburgerButton/>,
            }}>
                <Stack.Screen name="home" options={{title: "Home"}}/>
                <Stack.Screen name="iidx" options={{title: "beatmania IIDX"}}/>
                <Stack.Screen name="sdvx" options={{title: "SOUND VOLTEX"}}/>
                <Stack.Screen name="gd" options={{title: "GITADORA"}}/>
                <Stack.Screen name="settings" options={{title: "Settings"}}/>
                <Stack.Screen name="debug" options={{title: "Debug"}}/>
                <Stack.Screen name="logout" options={{title: "Logout"}}/>
            </Stack>
        </DrawerMenu>
    );
}
