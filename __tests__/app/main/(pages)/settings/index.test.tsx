import React from "react";
import {fireEvent, render, screen} from "@testing-library/react-native";
import Settings from "@/app/main/(pages)/settings/index";
import {useThemeStore} from "@/store/theme";

jest.mock("@/components/shared/modal/PrimaryColorSetting", () => {
    const {createElement} = require("react");
    return {
        __esModule: true,
        default: ({visible}: {visible: boolean}) => visible ? createElement("View", {testID: "color-picker"}) : null,
    };
});

describe("Settings", () => {
    beforeEach(() => {
        useThemeStore.setState({primaryColor: "#123456", appearance: "system"});
    });

    it("opens the colour picker only when the primary colour is pressed", async () => {
        await render(<Settings/>);
        expect(screen.queryByTestId("color-picker")).toBeNull();
        await fireEvent.press(screen.getByRole("button", {name: "Primary color"}));
        expect(screen.getByTestId("color-picker")).toBeTruthy();
    });

    it("previews the current primary colour", async () => {
        await render(<Settings/>);
        expect(screen.getByTestId("primary-color-swatch")).toHaveStyle({backgroundColor: "#123456"});
    });

    it("selects the chosen theme", async () => {
        await render(<Settings/>);
        expect(screen.getByRole("radio", {name: "System"})).toBeChecked();
        await fireEvent.press(screen.getByRole("radio", {name: "Dark"}));
        expect(useThemeStore.getState().appearance).toBe("dark");
        expect(screen.getByRole("radio", {name: "Dark"})).toBeChecked();
        expect(screen.getByRole("radio", {name: "System"})).not.toBeChecked();
    });
});
