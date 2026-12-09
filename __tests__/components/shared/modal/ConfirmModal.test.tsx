import React from "react";
import {fireEvent, render, screen} from "@testing-library/react-native";
import ConfirmModal from "@/components/shared/modal/ConfirmModal";

jest.mock("react-native-safe-area-context", () => ({
    SafeAreaProvider: ({children}: {children: React.ReactNode}) => children,
}));

jest.mock("@rn-primitives/dialog", () => {
    const {createElement} = require("react");
    return {
        Root: ({children, ...props}: Record<string, unknown>) =>
            createElement("View", {testID: "dialog-root", ...props}, children),
        Overlay: ({children}: Record<string, unknown>) => createElement("View", null, children),
        Portal: ({children}: Record<string, unknown>) => createElement("View", null, children),
        Content: ({children, ...props}: Record<string, unknown>) => createElement("View", props, children),
        Title: (props: Record<string, unknown>) => createElement("View", props),
    };
});

function renderModal(overrides: Partial<React.ComponentProps<typeof ConfirmModal>> = {}) {
    const props = {
        visible: true,
        title: "Log out?",
        message: "You'll need to sign in again.",
        confirmLabel: "Log out",
        onConfirm: jest.fn(),
        onCancel: jest.fn(),
        ...overrides,
    };
    return render(<ConfirmModal {...props}/>).then(() => props);
}

describe("ConfirmModal", () => {
    it("shows the title, message and both choices", async () => {
        await renderModal();
        expect(screen.getByText("Log out?")).toBeTruthy();
        expect(screen.getByText("You'll need to sign in again.")).toBeTruthy();
        expect(screen.getByText("Cancel")).toBeTruthy();
        expect(screen.getByText("Log out")).toBeTruthy();
    });

    it("confirms", async () => {
        const props = await renderModal();
        await fireEvent.press(screen.getByText("Log out"));
        expect(props.onConfirm).toHaveBeenCalled();
        expect(props.onCancel).not.toHaveBeenCalled();
    });

    it("cancels", async () => {
        const props = await renderModal();
        await fireEvent.press(screen.getByText("Cancel"));
        expect(props.onCancel).toHaveBeenCalled();
        expect(props.onConfirm).not.toHaveBeenCalled();
    });

    it("cancels when the dialog is dismissed", async () => {
        const props = await renderModal();
        screen.getByTestId("dialog-root").props.onOpenChange(false);
        expect(props.onCancel).toHaveBeenCalled();
    });
});
