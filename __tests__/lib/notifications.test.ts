import {MessageSeverity} from "@/enums/message-severity";
import {useToastStore} from "@/store/toast";
import * as Haptics from "expo-haptics";
import {displayMessage, registerToastHandler} from "@/lib/notifications";

jest.mock("expo-haptics", () => ({
    notificationAsync: jest.fn(() => Promise.resolve()),
    NotificationFeedbackType: {Success: "success", Warning: "warning", Error: "error"},
}));

describe("displayMessage", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
        useToastStore.setState({toasts: []});
        registerToastHandler(useToastStore.getState().addToast);
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it("displays error message", () => {
        displayMessage(MessageSeverity.ERROR, "Something went wrong");
        const toasts = useToastStore.getState().toasts;
        expect(toasts).toHaveLength(1);
        expect(toasts[0]).toEqual(
            expect.objectContaining({
                title: "Error",
                description: "Something went wrong",
                severity: MessageSeverity.ERROR,
            })
        );
    });

    it.each([
        [MessageSeverity.ERROR, Haptics.NotificationFeedbackType.Error],
        [MessageSeverity.SUCCESS, Haptics.NotificationFeedbackType.Success],
    ])("plays the matching haptic for %s", (severity, haptic) => {
        displayMessage(severity, "Done");
        expect(Haptics.notificationAsync).toHaveBeenCalledWith(haptic);
    });

    it("does nothing before a toast handler is registered", () => {
        jest.isolateModules(() => {
            const fresh = require("@/lib/notifications") as typeof import("@/lib/notifications");
            const freshHaptics = require("expo-haptics") as typeof Haptics;
            expect(() => fresh.displayMessage(MessageSeverity.ERROR, "Too early")).not.toThrow();
            expect(freshHaptics.notificationAsync).not.toHaveBeenCalled();
        });
    });
});
