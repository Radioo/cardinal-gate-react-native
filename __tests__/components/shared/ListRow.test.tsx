import React from "react";
import {render, screen} from "@testing-library/react-native";
import {Text} from "react-native";
import ListRow from "@/components/shared/ListRow";
import {getDividerColor} from "@/lib/color-utils";

const mockUseTheme = jest.fn();

jest.mock("@/hooks/useTheme", () => ({
    __esModule: true,
    default: () => mockUseTheme(),
}));

describe("ListRow", () => {
    it.each([
        ["light", "#11181C", false],
        ["dark", "#ECEDEE", true],
    ])("separates rows with a neutral divider in %s mode", async (scheme, text, isDark) => {
        mockUseTheme.mockReturnValue({scheme, text, primary: "#f28b28"});
        await render(<ListRow><Text>Row</Text></ListRow>);
        expect(screen.getByText("Row").parent).toHaveStyle({
            borderBottomWidth: 1,
            borderBottomColor: getDividerColor(text, isDark),
        });
    });
});
