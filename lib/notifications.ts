import {MessageSeverity} from "@/enums/message-severity";
import * as Haptics from "expo-haptics";

type AddToastFn = (toast: { severity: MessageSeverity; title: string; description: string }) => void;

const titles: Record<MessageSeverity, string> = {
    [MessageSeverity.ERROR]: "Error",
    [MessageSeverity.SUCCESS]: "Success",
};

const hapticTypes: Record<MessageSeverity, Haptics.NotificationFeedbackType> = {
    [MessageSeverity.SUCCESS]: Haptics.NotificationFeedbackType.Success,
    [MessageSeverity.ERROR]: Haptics.NotificationFeedbackType.Error,
};

let _addToast: AddToastFn | null = null;

export function registerToastHandler(addToast: AddToastFn) {
    _addToast = addToast;
}

export function displayMessage(severity: MessageSeverity, message: string) {
    if (!_addToast) return;
    _addToast({
        severity,
        title: titles[severity],
        description: message,
    });
    void Haptics.notificationAsync(hapticTypes[severity]).catch(() => {});
}
