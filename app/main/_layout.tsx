import {Redirect, Stack, usePathname} from "expo-router";
import DrawerMenu, {HamburgerButton} from "@/components/shared/DrawerMenu";
import {getMainPageTitle} from "@/constants/main-pages";
import useActiveProfile from "@/hooks/useActiveProfile";

const renderHamburger = () => <HamburgerButton/>;

export default function Layout() {
    const activeProfile = useActiveProfile();
    const title = getMainPageTitle(usePathname());

    if (activeProfile === null) {
        return <Redirect href="/"/>;
    }

    return (
        <DrawerMenu>
            <Stack screenOptions={{animation: "none", headerBackVisible: false, headerLeft: renderHamburger}}>
                <Stack.Screen name="(pages)" options={{title}}/>
            </Stack>
        </DrawerMenu>
    );
}
