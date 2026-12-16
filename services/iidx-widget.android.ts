import AsyncStorage from "@react-native-async-storage/async-storage";
import {requestWidgetUpdate, WidgetInfo, WidgetRepresentation, WidgetTaskHandlerProps} from "react-native-android-widget";
import {ANDROID_WIDGET_PLAY_COUNT} from "@/lib/android-iidx-widget";
import {AccountResult, ACTIVE_ACCOUNT_OPTION, buildIidxWidgetProps, getAccountOptions} from "@/lib/iidx-widget-data";
import {loadIidxWidgetAccounts} from "@/services/iidx-widget-accounts";
import {getActiveProfile, getProfiles, initProfiles} from "@/services/profiles";
import {IidxWidgetProps} from "@/types/iidx-widget";
import {renderAndroidIidxWidget} from "@/widgets/android/AndroidIidxPlaysWidget";

const WIDGET_NAME = "IidxPlays";
const DATA_KEY = "iidx-widget-data";
const ACCOUNT_KEY_PREFIX = "iidx-widget-account-";

let current: IidxWidgetProps | undefined;
let restorePromise: Promise<void> | null = null;
let latestRefresh = 0;
let backgroundRefresh: Promise<void> | null = null;

function restore(): Promise<void> {
    restorePromise ??= AsyncStorage.getItem(DATA_KEY).then(
        (saved) => {
            if (saved !== null) current ??= JSON.parse(saved) as IidxWidgetProps;
        },
    ).catch(() => undefined);
    return restorePromise;
}

function update(results?: Record<string, AccountResult | undefined>): IidxWidgetProps {
    current = buildIidxWidgetProps(getProfiles(), getActiveProfile()?.id ?? null, current, results, ANDROID_WIDGET_PLAY_COUNT);
    return current;
}

async function draw(data: IidxWidgetProps, {widgetId, width, height, screenInfo}: WidgetInfo): Promise<WidgetRepresentation> {
    const chosenAccount = await getWidgetAccount(widgetId);
    return renderAndroidIidxWidget({data, chosenAccount, width, height, fontScale: screenInfo.fontScale, now: new Date()});
}

async function publish(results?: Record<string, AccountResult | undefined>): Promise<void> {
    const data = update(results);
    await AsyncStorage.setItem(DATA_KEY, JSON.stringify(data));
    await requestWidgetUpdate({widgetName: WIDGET_NAME, renderWidget: (info) => draw(data, info)});
}

export async function getWidgetAccount(widgetId: number): Promise<string> {
    return await AsyncStorage.getItem(`${ACCOUNT_KEY_PREFIX}${widgetId}`) ?? ACTIVE_ACCOUNT_OPTION.value;
}

export async function saveWidgetAccount(widgetId: number, account: string): Promise<void> {
    await AsyncStorage.setItem(`${ACCOUNT_KEY_PREFIX}${widgetId}`, account);
}

export async function getWidgetAccountOptions() {
    await restore();
    await initProfiles();
    if (Object.values(update().accounts).some(({djName}) => djName === "")) await refreshIidxWidget();
    return getAccountOptions(update());
}

export async function drawIidxWidget(info: WidgetInfo): Promise<WidgetRepresentation> {
    await restore();
    await initProfiles();
    return draw(update(), info);
}

export async function publishIidxWidget(): Promise<void> {
    await restore();
    await publish();
}

export async function refreshIidxWidget(): Promise<void> {
    const refresh = ++latestRefresh;
    await restore();
    const results = await loadIidxWidgetAccounts(getProfiles(), ANDROID_WIDGET_PLAY_COUNT);
    if (refresh !== latestRefresh) return;
    await publish(results);
}

export async function scheduleIidxWidgetRefresh(): Promise<void> {}

export async function handleIidxWidgetTask({widgetAction, widgetInfo, renderWidget}: WidgetTaskHandlerProps): Promise<void> {
    if (widgetAction === "WIDGET_DELETED") {
        await AsyncStorage.removeItem(`${ACCOUNT_KEY_PREFIX}${widgetInfo.widgetId}`);
        return;
    }

    renderWidget(await drawIidxWidget(widgetInfo));
    if (widgetAction !== "WIDGET_ADDED" && widgetAction !== "WIDGET_UPDATE") return;

    backgroundRefresh ??= refreshIidxWidget().finally(() => {
        backgroundRefresh = null;
    });
    await backgroundRefresh;
    renderWidget(await drawIidxWidget(widgetInfo));
}
