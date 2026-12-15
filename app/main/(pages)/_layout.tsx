import {Stack} from "expo-router";
import {MAIN_PAGES} from "@/constants/main-pages";

export default function PagesLayout() {
    return (
        <Stack screenOptions={{animation: "none", headerShown: false}}>
            {MAIN_PAGES.map(({name, title}) => <Stack.Screen key={name} name={name} options={{title}}/>)}
        </Stack>
    );
}
