import React from "react";
import {fireEvent, render, screen, waitFor} from "@testing-library/react-native";
import {makeProfile, setProfiles} from "../helpers/profiles";

import ProfilesScreen from "@/app/profiles";
import {useProfileStore} from "@/store/profiles";
import {displayMessage} from "@/lib/notifications";

const mockReplace = jest.fn();
const mockPush = jest.fn();

jest.mock("expo-router", () => ({
    router: {replace: (...args: unknown[]) => mockReplace(...args), push: (...args: unknown[]) => mockPush(...args)},
    Stack: {Screen: () => null},
}));

jest.mock("@/assets/svg/Logo", () => ({__esModule: true, default: () => null}));
jest.mock("@/lib/notifications", () => ({displayMessage: jest.fn()}));
jest.mock("@/services/secure-storage", () => ({clearSecureValue: jest.fn().mockResolvedValue(undefined)}));

describe("ProfilesScreen", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        setProfiles([makeProfile("dev", 1, "alice"), makeProfile("nageki", 2, "bob")], null);
    });

    it("lists saved accounts with their environment", async () => {
        await render(<ProfilesScreen />);
        expect(screen.getByText("alice")).toBeTruthy();
        expect(screen.getByText("Dev")).toBeTruthy();
        expect(screen.getByText("bob")).toBeTruthy();
        expect(screen.getByText("Nageki")).toBeTruthy();
    });

    it("switches to an account and opens home", async () => {
        await render(<ProfilesScreen />);
        await fireEvent.press(screen.getByLabelText("Use bob on Nageki"));
        expect(useProfileStore.getState().activeProfileId).toBe("nageki_2");
        expect(mockReplace).toHaveBeenCalledWith("/main/home");
    });

    it("removes an account", async () => {
        await render(<ProfilesScreen />);
        await fireEvent.press(screen.getByLabelText("Remove alice"));
        await waitFor(() => expect(screen.queryByText("alice")).toBeNull());
        expect(useProfileStore.getState().profiles.map((p) => p.id)).toEqual(["nageki_2"]);
        expect(displayMessage).not.toHaveBeenCalled();
    });

    it("opens the login screen to add an account", async () => {
        await render(<ProfilesScreen />);
        await fireEvent.press(screen.getByText("Add account"));
        expect(mockPush).toHaveBeenCalledWith("/login");
    });
});
