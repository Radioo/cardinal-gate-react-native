import React from "react";
import {render, screen} from "@testing-library/react-native";
import SdvxClearTypeItem from "@/components/sdvx/SdvxClearTypeItem";
import {SdvxClearType} from "@/enums/sdvx-clear-type";

jest.mock("@/components/sdvx/SdvxPerfectUltimateChainItem", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: () => createElement("View", {testID: "puc-item"})};
});

describe("SdvxClearTypeItem", () => {
    it("renders CLEAR label for CLEAR", async () => {
        await render(<SdvxClearTypeItem clearType={SdvxClearType.CLEAR}/>);
        expect(screen.getByText("CLEAR")).toBeTruthy();
    });

    it("renders EXC CLEAR label for EXCESSIVE_CLEAR", async () => {
        await render(<SdvxClearTypeItem clearType={SdvxClearType.EXCESSIVE_CLEAR}/>);
        expect(screen.getByText("EXC CLEAR")).toBeTruthy();
    });

    it("delegates to PerfectUltimateChain component for PUC", async () => {
        await render(<SdvxClearTypeItem clearType={SdvxClearType.PERFECT_ULTIMATE_CHAIN}/>);
        expect(screen.getByTestId("puc-item")).toBeTruthy();
    });
});
