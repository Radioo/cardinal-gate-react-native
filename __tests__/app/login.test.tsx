import React from "react";
import {act, render, screen, fireEvent, waitFor} from "@testing-library/react-native";
import {TestRendererJSON} from "../helpers/types";
import {findAllInArray} from "../helpers/tree-utils";

import {fetchApi} from "@/services/api";
import {addProfile} from "@/services/profiles";
import {clearProfiles, makeProfile, setProfiles} from "../helpers/profiles";
import {displayMessage} from "@/lib/notifications";
import {MessageSeverity} from "@/enums/message-severity";
import {router} from "expo-router";
import LoginScreen from "@/app/login";

jest.mock("expo-router", () => ({
    router: {replace: jest.fn()},
    Stack: Object.assign(
        require("react").createElement.bind(null, "View"),
        {Screen: (p: Record<string, unknown>) => require("react").createElement("View", p)}
    ),
}));

jest.mock("expo-device", () => ({deviceName: "Test Device"}));
jest.mock("@/services/api", () => ({__esModule: true, fetchApi: jest.fn()}));
jest.mock("@/services/profiles", () => ({addProfile: jest.fn().mockResolvedValue(undefined)}));

jest.mock("@/components/ui/select", () => {
    const {createContext, createElement, useContext} = require("react");
    const Ctx = createContext(null);
    return {
        Select: ({children, onValueChange, value}: {children: unknown; onValueChange: (mockOption: unknown) => void; value: {label: string}}) =>
            createElement(Ctx.Provider, {value: onValueChange}, createElement("View", {testID: "env-select", selected: value.label}, children)),
        SelectTrigger: ({children}: {children: unknown}) => createElement("View", null, children),
        SelectValue: () => null,
        SelectContent: ({children}: {children: unknown}) => createElement("View", null, children),
        SelectItem: ({value, label}: {value: string; label: string}) => {
            const onValueChange = useContext(Ctx) as (mockOption: unknown) => void;
            return createElement("Text", {onPress: () => onValueChange({value, label})}, `option:${label}`);
        },
    };
});
jest.mock("@/lib/notifications", () => ({displayMessage: jest.fn()}));

jest.mock("@/assets/svg/Logo", () => {
    const {createElement} = require("react");
    return {__esModule: true, default: (props: Record<string, unknown>) => createElement("View", {...props, testID: "logo"})};
});


async function getTree(): Promise<(TestRendererJSON | string)[]> {
    await render(<LoginScreen />);
    const json = screen.toJSON();
    if (Array.isArray(json)) return json;
    if (json) return [json];
    return [];
}

describe("LoginScreen", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        clearProfiles();
    });

    it("keeps the whole form scrollable and its buttons tappable while the keyboard is open", async () => {
        const nodes = await getTree();
        const [scroller] = findAllInArray(nodes, n => n.type === "RCTScrollView");
        expect(scroller.props.keyboardShouldPersistTaps).toBe("handled");
        expect(findAllInArray([scroller], n => n.type === "TextInput")).toHaveLength(3);
    });

    it("renders password field with secureTextEntry", async () => {
        const nodes = await getTree();
        const inputs = findAllInArray(nodes, n => n.type === "TextInput");
        const passwordInput = inputs.find(n => n.props["aria-labelledby"] === "password-label");
        expect(passwordInput).toBeDefined();
        expect(passwordInput?.props.secureTextEntry).toBe(true);
    });

    it("renders username field with autoCapitalize none", async () => {
        const nodes = await getTree();
        const inputs = findAllInArray(nodes, n => n.type === "TextInput");
        const usernameInput = inputs.find(n => n.props["aria-labelledby"] === "username-label");
        expect(usernameInput).toBeDefined();
        expect(usernameInput?.props.autoCapitalize).toBe("none");
    });

    it("calls fetchApi and navigates on successful login", async () => {
        const mockFetchApi = fetchApi as jest.Mock;
        mockFetchApi.mockResolvedValueOnce({account_id: 42, token: "test-token-123"});

        await render(<LoginScreen />);
        await fireEvent.changeText(screen.getByLabelText("Username or email"), "testuser");
        await fireEvent.changeText(screen.getByLabelText("Password"), "testpass");
        await fireEvent.press(screen.getByText("Login"));

        await waitFor(() => {
            expect(mockFetchApi).toHaveBeenCalledWith(
                "https://cgate.dev/api/old_api/api2/authorize",
                expect.objectContaining({method: "POST"}),
                {skipAuth: true, skipRootUrl: true},
            );
        });
        expect(displayMessage).not.toHaveBeenCalled();
        expect(addProfile).toHaveBeenCalledWith({environmentId: "dev", accountId: 42, username: "testuser", token: "test-token-123"});
        expect(router.replace).toHaveBeenCalledWith("/main/home");
    });

    it("shows error message on login failure", async () => {
        const mockFetchApi = fetchApi as jest.Mock;
        mockFetchApi.mockRejectedValueOnce(new Error("Invalid credentials"));

        await render(<LoginScreen />);
        await fireEvent.changeText(screen.getByLabelText("Username or email"), "baduser");
        await fireEvent.changeText(screen.getByLabelText("Password"), "badpass");
        await fireEvent.press(screen.getByText("Login"));

        await waitFor(() => {
            expect(displayMessage).toHaveBeenCalledWith(MessageSeverity.ERROR, "Invalid credentials");
        });
        expect(addProfile).not.toHaveBeenCalled();
        expect(router.replace).not.toHaveBeenCalled();
    });

    it("defaults to the Dev environment and offers Mock in development builds", async () => {
        await render(<LoginScreen />);
        expect(screen.getByTestId("env-select").props.selected).toBe("Dev");
        for (const name of ["Dev", "Ganymede", "Nageki", "Mock"]) {
            expect(screen.getByText(`option:${name}`)).toBeTruthy();
        }
    });

    it("logs in to the chosen environment", async () => {
        const mockFetchApi = fetchApi as jest.Mock;
        mockFetchApi.mockResolvedValueOnce({account_id: 7, token: "t"});

        await render(<LoginScreen />);
        await fireEvent.press(screen.getByText("option:Nageki"));
        await fireEvent.changeText(screen.getByLabelText("Username or email"), "alice");
        await fireEvent.press(screen.getByText("Login"));

        await waitFor(() => expect(addProfile).toHaveBeenCalled());
        expect(mockFetchApi.mock.calls[0][0]).toBe("https://nageki-cg.net/api/old_api/api2/authorize");
        expect(addProfile).toHaveBeenCalledWith(expect.objectContaining({environmentId: "nageki", accountId: 7}));
    });

    it("offers a way back to saved accounts only when some exist", async () => {
        await render(<LoginScreen />);
        expect(screen.queryByText("Back to saved accounts")).toBeNull();

        await act(async () => setProfiles([makeProfile("dev", 1)]));
        await render(<LoginScreen />);
        await fireEvent.press(screen.getByText("Back to saved accounts"));
        expect(router.replace).toHaveBeenCalledWith("/profiles");
    });
});
