import React from "react";
import {render, screen} from "@testing-library/react-native";
import GdTotalSkill from "@/components/gd/GdTotalSkill";
import {SKILL_GRADIENT_TIERS} from "@/constants/gd-skill-tiers";

jest.mock("@/components/shared/GradientText", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: ({children, ...props}: Record<string, unknown>) => createElement("Text", props, children)};
});

describe("GdTotalSkill", () => {
    it("renders the title and formatted skill values", async () => {
        await render(<GdTotalSkill name="Drums" skill={50000} allMusicSkill={40000} />);
        expect(screen.getByText("Drums")).toBeTruthy();
        expect(screen.getByText("500.00")).toBeTruthy();
        expect(screen.getByText("400.00")).toBeTruthy();
    });

    it("renders ??? for undefined skill values", async () => {
        await render(<GdTotalSkill name="Guitar" />);
        expect(screen.getByText("Guitar")).toBeTruthy();
        expect(screen.getAllByText("???").length).toBeGreaterThan(0);
    });

    describe("skill gradient", () => {
        const gradientFor = async (skill?: number) => {
            await render(<GdTotalSkill name="Drums" skill={skill} />);
            return screen.getAllByText(skill === undefined ? "???" : /^\d/)[0].props.colors;
        };
        const tier = (threshold: number) => SKILL_GRADIENT_TIERS.find(t => t.threshold === threshold)!.colors;

        it("lists the tiers from highest to lowest threshold, which the lookup depends on", () => {
            const thresholds = SKILL_GRADIENT_TIERS.map(t => t.threshold);
            expect(thresholds).toEqual([...thresholds].sort((a, b) => b - a));
        });

        it("uses a tier's colours from exactly its threshold", async () => {
            expect(await gradientFor(800000)).toBe(tier(800000));
        });

        it("drops to the next tier just below a threshold", async () => {
            expect(await gradientFor(799999)).toBe(tier(750000));
        });

        it("uses the top tier for any skill above the highest threshold", async () => {
            expect(await gradientFor(999999)).toBe(tier(850000));
        });

        it("uses plain white below the lowest tier", async () => {
            expect(await gradientFor(99999)).toEqual(["#ffffff", "#ffffff"]);
        });

        it("uses the no-data grey when the skill is missing", async () => {
            expect(await gradientFor(undefined)).toEqual(["#888888", "#888888"]);
        });
    });
});
