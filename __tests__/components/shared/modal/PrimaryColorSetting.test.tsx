import React from "react";
import {Platform} from "react-native";
import {act, render, screen, fireEvent} from "@testing-library/react-native";
import PrimaryColorSetting from "@/components/shared/modal/PrimaryColorSetting";

let capturedColorPickerProps: Record<string, unknown> = {};

jest.mock("reanimated-color-picker", () => {
    const {createElement} = require("react");
    const ColorPicker = ({children, ...props}: {children: React.ReactNode} & Record<string, unknown>) => {
        capturedColorPickerProps = props;
        return createElement("View", {testID: "color-picker"}, children);
    };
    return {
        __esModule: true,
        default: ColorPicker,
        Panel1: (props: Record<string, unknown>) => createElement("View", {testID: "panel1", ...props}),
        Preview: (props: Record<string, unknown>) => createElement("View", {testID: "preview", ...props}),
        OpacitySlider: (props: Record<string, unknown>) => createElement("View", {testID: "opacity-slider", ...props}),
        HueSlider: (props: Record<string, unknown>) => createElement("View", {testID: "hue-slider", ...props}),
    };
});

const mockGetMaterialYouAccent = jest.fn<string | null, []>(() => null);

jest.mock("@/modules/expo-material-you/src", () => ({
    getMaterialYouAccent: () => mockGetMaterialYouAccent(),
}));

const mockSetPrimaryColor = jest.fn();
let mockPrimaryColor = "#f28b28";

jest.mock("@/store/theme", () => ({
    useThemeStore: () => ({primaryColor: mockPrimaryColor, setPrimaryColor: mockSetPrimaryColor}),
}));

jest.mock("@/components/shared/modal/ModalBase", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: ({children, visible}: {children: React.ReactNode, visible: boolean}) =>
        visible ? createElement("View", null, children) : null};
});

describe("PrimaryColorSetting", () => {
    afterEach(() => {
        Platform.OS = "ios";
    });

    beforeEach(() => {
        capturedColorPickerProps = {};
        mockSetPrimaryColor.mockClear();
        mockPrimaryColor = "#f28b28";
        mockGetMaterialYouAccent.mockReset().mockReturnValue(null);
    });

    it("renders color picker with current primary color", async () => {
        await render(<PrimaryColorSetting visible={true} onClose={jest.fn()} />);
        expect(capturedColorPickerProps.value).toBe("#f28b28");
    });

    it("calls onClose when Cancel is pressed", async () => {
        const onClose = jest.fn();
        await render(<PrimaryColorSetting visible={true} onClose={onClose} />);
        await fireEvent.press(screen.getByText("Cancel"));
        expect(onClose).toHaveBeenCalled();
    });

    it("calls setPrimaryColor and onClose when Apply is pressed", async () => {
        const onClose = jest.fn();
        await render(<PrimaryColorSetting visible={true} onClose={onClose} />);
        await fireEvent.press(screen.getByText("Apply"));
        expect(mockSetPrimaryColor).toHaveBeenCalledWith("#f28b28");
        expect(onClose).toHaveBeenCalled();
    });

    it("hides Material You button when accent is null", async () => {
        mockGetMaterialYouAccent.mockReturnValue(null);
        await render(<PrimaryColorSetting visible={true} onClose={jest.fn()} />);
        expect(screen.queryByText("Use Material You Color")).toBeNull();
    });

    it("shows Material You button when accent is available", async () => {
        mockGetMaterialYouAccent.mockReturnValue("#5B5EA6");
        await render(<PrimaryColorSetting visible={true} onClose={jest.fn()} />);
        expect(screen.getByText("Use Material You Color")).toBeTruthy();
    });

    it("applies Material You color when button is pressed then Apply", async () => {
        mockGetMaterialYouAccent.mockReturnValue("#5B5EA6");
        const onClose = jest.fn();
        await render(<PrimaryColorSetting visible={true} onClose={onClose} />);

        await fireEvent.press(screen.getByText("Use Material You Color"));
        await fireEvent.press(screen.getByText("Apply"));

        expect(mockSetPrimaryColor).toHaveBeenCalledWith("#5B5EA6");
        expect(onClose).toHaveBeenCalled();
    });

    it("reopens on the colour that was applied", async () => {
        const onClose = jest.fn();
        const {rerender} = await render(<PrimaryColorSetting visible={true} onClose={onClose} />);
        mockPrimaryColor = "#288bf2";
        await rerender(<PrimaryColorSetting visible={false} onClose={onClose} />);
        await rerender(<PrimaryColorSetting visible={true} onClose={onClose} />);
        expect(capturedColorPickerProps.value).toBe("#288bf2");
    });

    it("forgets a colour that was picked and then cancelled", async () => {
        const onClose = jest.fn();
        const {rerender} = await render(<PrimaryColorSetting visible={true} onClose={onClose} />);
        await act(async () => (capturedColorPickerProps.onCompleteJS as (color: {hex: string}) => void)({hex: "#00ff00"}));
        await fireEvent.press(screen.getByText("Cancel"));
        await rerender(<PrimaryColorSetting visible={false} onClose={onClose} />);
        await rerender(<PrimaryColorSetting visible={true} onClose={onClose} />);
        await fireEvent.press(screen.getByText("Apply"));
        expect(mockSetPrimaryColor).toHaveBeenCalledWith("#f28b28");
    });
});
