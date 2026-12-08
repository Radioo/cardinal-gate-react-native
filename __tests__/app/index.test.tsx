import React from "react";
import {render, screen} from "@testing-library/react-native";
import {TestRendererJSON} from "../helpers/types";
import {clearProfiles, makeProfile, setProfiles} from "../helpers/profiles";

import Root from "@/app/index";

jest.mock("expo-router", () => {
    const {createElement} = require("react");
    return {
        Redirect: ({href}: {href: string}) => createElement("View", {testID: `redirect-${href}`}),
    };
});

async function renderedRedirect(): Promise<string> {
    await render(<Root />);
    return (screen.toJSON() as TestRendererJSON).props.testID as string;
}

describe("Root", () => {
    beforeEach(() => {
        clearProfiles();
    });

    it("redirects to /main/home when a profile is active", async () => {
        setProfiles([makeProfile("dev", 1)]);
        expect(await renderedRedirect()).toBe("redirect-/main/home");
    });

    it("redirects to the account list when profiles are saved but none is active", async () => {
        setProfiles([makeProfile("dev", 1)], null);
        expect(await renderedRedirect()).toBe("redirect-/profiles");
    });

    it("redirects to /login when no profiles are saved", async () => {
        expect(await renderedRedirect()).toBe("redirect-/login");
    });

    it("ignores saved profiles whose environment is not in this build", async () => {
        setProfiles([{id: "gone_1", environmentId: "gone" as never, accountId: 1, username: "x"}]);
        expect(await renderedRedirect()).toBe("redirect-/login");
    });
});
