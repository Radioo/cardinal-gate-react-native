import React from "react";
import {render, screen} from "@testing-library/react-native";
import IidxClearTypeItem from "@/components/iidx/IidxClearTypeItem";
import {IidxClearType} from "@/enums/iidx-clear-type";

jest.mock("@/components/iidx/IidxFullComboClearTypeItem", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: () => createElement("View", {testID: "fc-item"})};
});

describe("IidxClearTypeItem", () => {
    it("renders the clear type label for CLEAR", async () => {
        await render(<IidxClearTypeItem clearType={IidxClearType.CLEAR}/>);
        expect(screen.getByText(IidxClearType.CLEAR)).toBeTruthy();
    });

    it("renders the shortened label for EX_HARD_CLEAR", async () => {
        await render(<IidxClearTypeItem clearType={IidxClearType.EX_HARD_CLEAR}/>);
        expect(screen.getByText("EXH CLEAR")).toBeTruthy();
    });

    it("delegates to FullCombo component for FULL_COMBO", async () => {
        await render(<IidxClearTypeItem clearType={IidxClearType.FULL_COMBO}/>);
        expect(screen.getByTestId("fc-item")).toBeTruthy();
    });
});
