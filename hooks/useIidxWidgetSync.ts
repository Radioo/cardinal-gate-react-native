import {useEffect} from "react";
import {AppState} from "react-native";
import {publishIidxWidget, refreshIidxWidget, scheduleIidxWidgetRefresh} from "@/services/iidx-widget";
import {useProfileStore} from "@/store/profiles";

const ACCOUNT_CHANGE_DELAY_MS = 300;
const MIN_REFRESH_GAP_MS = 60_000;

function ignoreWidgetError(): void {}

export default function useIidxWidgetSync(isReady: boolean): void {
    useEffect(() => {
        if (!isReady) return;

        let lastRefresh = 0;
        let accountChangeTimer: ReturnType<typeof setTimeout> | undefined;

        const refresh = () => {
            lastRefresh = Date.now();
            refreshIidxWidget().catch(ignoreWidgetError);
        };

        publishIidxWidget().catch(ignoreWidgetError);
        refresh();
        scheduleIidxWidgetRefresh().catch(ignoreWidgetError);

        const unsubscribe = useProfileStore.subscribe(() => {
            publishIidxWidget().catch(ignoreWidgetError);
            clearTimeout(accountChangeTimer);
            accountChangeTimer = setTimeout(refresh, ACCOUNT_CHANGE_DELAY_MS);
        });
        const appState = AppState.addEventListener("change", (state) => {
            if (state === "active" && Date.now() - lastRefresh >= MIN_REFRESH_GAP_MS) refresh();
        });

        return () => {
            clearTimeout(accountChangeTimer);
            unsubscribe();
            appState.remove();
        };
    }, [isReady]);
}
