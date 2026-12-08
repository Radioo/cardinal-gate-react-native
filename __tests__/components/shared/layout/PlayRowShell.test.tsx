import React from "react";
import {render, screen} from "@testing-library/react-native";
import {Text} from "react-native";
import PlayRowShell from "@/components/shared/layout/PlayRowShell";
import {collectText} from "../../../helpers/tree-utils";
import {TestRendererJSON} from "../../../helpers/types";

describe("PlayRowShell", () => {
    it("renders the title and artist", async () => {
        await render(
            <PlayRowShell
                title="Song Title"
                artist="Some Artist"
                difficultyChip={<Text>DIFF</Text>}
            >
                <Text>stats</Text>
            </PlayRowShell>,
        );
        const tree = screen.toJSON() as TestRendererJSON;
        const texts = collectText(tree);
        expect(texts).toContain("Song Title");
        expect(texts).toContain("Some Artist");
    });
});
