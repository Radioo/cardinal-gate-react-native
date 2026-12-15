import * as BackgroundTask from "expo-background-task";
import * as TaskManager from "expo-task-manager";
import {AccountResult, buildIidxWidgetProps, getAccountOptions} from "@/lib/iidx-widget-data";
import {loadIidxWidgetAccounts} from "@/services/iidx-widget-accounts";
import {getActiveProfile, getProfiles, initProfiles} from "@/services/profiles";
import {IidxWidgetProps} from "@/types/iidx-widget";
import IidxPlaysWidget from "@/widgets/IidxPlaysWidget";

const REFRESH_TASK = "refresh-iidx-widget";
const REFRESH_INTERVAL_MINUTES = 30;

let current: IidxWidgetProps | undefined;
let restorePromise: Promise<void> | null = null;
let publishedOptions = "";
let latestRefresh = 0;

function restore(): Promise<void> {
    restorePromise ??= IidxPlaysWidget.getTimeline().then(
        (timeline) => {
            current ??= timeline[0]?.props;
        },
        () => undefined,
    );
    return restorePromise;
}

function nextMidnight(now: Date): Date {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
}

function publish(results?: Record<string, AccountResult | undefined>): void {
    const profiles = getProfiles();
    const options = getAccountOptions(profiles);
    const serializedOptions = JSON.stringify(options);

    if (serializedOptions !== publishedOptions) {
        IidxPlaysWidget.setConfigurationParameterEnum("account", options);
        publishedOptions = serializedOptions;
    }

    current = buildIidxWidgetProps(profiles, getActiveProfile()?.id ?? null, current, results);
    const now = new Date();
    IidxPlaysWidget.updateTimeline([
        {date: now, props: current},
        {date: nextMidnight(now), props: current},
    ]);
}

export async function publishIidxWidget(): Promise<void> {
    await restore();
    publish();
}

export async function refreshIidxWidget(): Promise<void> {
    const refresh = ++latestRefresh;
    await restore();
    const results = await loadIidxWidgetAccounts(getProfiles());
    if (refresh !== latestRefresh) return;
    publish(results);
}

TaskManager.defineTask(REFRESH_TASK, async () => {
    try {
        await initProfiles();
        await refreshIidxWidget();
        return BackgroundTask.BackgroundTaskResult.Success;
    } catch {
        return BackgroundTask.BackgroundTaskResult.Failed;
    }
});

export async function scheduleIidxWidgetRefresh(): Promise<void> {
    if (await BackgroundTask.getStatusAsync() !== BackgroundTask.BackgroundTaskStatus.Available) return;
    await BackgroundTask.registerTaskAsync(REFRESH_TASK, {minimumInterval: REFRESH_INTERVAL_MINUTES});
}
