import React from "react";
import {render, screen} from "@testing-library/react-native";
import SeriesIcon from "@/components/shared/SeriesIcon";
import {Series} from "@/enums/series";

jest.mock("lucide-react-native", () => ({Gamepad2: "Gamepad2"}));

jest.mock("react-native-svg", () => ({SvgXml: "SvgXml"}));

const SERIES_WITH_ICON = Object.values(Series).filter((series) => series !== Series.DEAC);

describe("SeriesIcon", () => {
    it.each(SERIES_WITH_ICON)("draws the %s icon in the given color", async (series) => {
        await render(<SeriesIcon series={series} size={24} color="#123456"/>);
        const {xml, width, height} = screen.getByTestId(`series-icon-${series}`).props;
        expect(xml).toContain('fill="#123456"');
        expect(xml).not.toContain("currentColor");
        expect([width, height]).toEqual([24, 24]);
    });

    it("falls back to a generic icon for a series without its own", async () => {
        await render(<SeriesIcon series={Series.DEAC} size={24} color="#123456"/>);
        expect(screen.queryByTestId("series-icon-deac")).toBeNull();
        expect(screen.toJSON()).toMatchObject({type: "Gamepad2"});
    });
});
