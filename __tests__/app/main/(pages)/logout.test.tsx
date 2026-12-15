import React from "react";
import {render, waitFor} from "@testing-library/react-native";

import Logout from "@/app/main/(pages)/logout";

const mockReplace = jest.fn();
const mockRemoveProfile = jest.fn().mockResolvedValue(undefined);
const mockGetActiveProfile = jest.fn();
const mockDisplayMessage = jest.fn();

jest.mock("expo-router", () => ({router: {replace: (...args: unknown[]) => mockReplace(...args)}}));

jest.mock("@/services/profiles", () => ({
    getActiveProfile: () => mockGetActiveProfile(),
    removeProfile: (...args: unknown[]) => mockRemoveProfile(...args),
}));

jest.mock("@/lib/notifications", () => ({
    displayMessage: (...args: unknown[]) => mockDisplayMessage(...args),
}));

jest.mock("@/components/shared/feedback/FullScreenLoader", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: () => createElement("View", {testID: "loader"}, createElement("Text", null, "Loading"))};
});

describe("Logout", () => {
    beforeEach(() => {
        mockReplace.mockClear();
        mockRemoveProfile.mockClear();
        mockDisplayMessage.mockClear();
        mockRemoveProfile.mockResolvedValue(undefined);
        mockGetActiveProfile.mockReturnValue({id: "dev_1"});
    });

    it("removes the active profile on mount", async () => {
        await render(<Logout />);
        await waitFor(() => expect(mockRemoveProfile).toHaveBeenCalledWith("dev_1"));
    });

    it("redirects to the root route afterwards", async () => {
        await render(<Logout />);
        await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("/"));
    });

    it("still redirects when no profile is active", async () => {
        mockGetActiveProfile.mockReturnValue(null);
        await render(<Logout />);
        await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("/"));
        expect(mockRemoveProfile).not.toHaveBeenCalled();
    });

    it("shows an error toast and still redirects when removing fails", async () => {
        mockRemoveProfile.mockRejectedValueOnce(new Error("secure store offline"));
        await render(<Logout />);
        await waitFor(() => expect(mockDisplayMessage).toHaveBeenCalled());
        expect(mockDisplayMessage.mock.calls[0][1]).toBe("secure store offline");
        await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("/"));
    });
});
