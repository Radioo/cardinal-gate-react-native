import React from "react";
import {render} from "@testing-library/react-native";

import Settings from "@/app/main/settings/index";

let capturedPrimaryColorSettingProps: Record<string, unknown> | null = null;

jest.mock("@/components/shared/modal/PrimaryColorSetting", () => {
    const {createElement} = require("react");
    return {
        __esModule: true,
        default: (props: Record<string, unknown>) => {
            capturedPrimaryColorSettingProps = props;
            return createElement("View", {testID: "primary-color-setting", ...props});
        },
    };
});

jest.mock("lucide-react-native", () => ({
    Paintbrush: (props: Record<string, unknown>) => require("react").createElement("View", {...props, testID: "icon-paintbrush"}),
}));

describe("Settings Index", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        capturedPrimaryColorSettingProps = null;
    });

    it("PrimaryColorSetting starts not visible", async () => {
        await render(<Settings />);
        const props = capturedPrimaryColorSettingProps as Record<string, unknown>;
        expect(props).toBeTruthy();
        expect(props.visible).toBe(false);
    });
});
