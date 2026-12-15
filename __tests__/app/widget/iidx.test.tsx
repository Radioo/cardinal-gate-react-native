import React from "react";
import {render} from "@testing-library/react-native";
import OpenIidxPlaysFromWidget from "@/app/widget/iidx";
import {useProfileStore} from "@/store/profiles";
import {Profile} from "@/types/profile";

const mockRedirect = jest.fn();
let mockParams: {account?: string} = {};

jest.mock("expo-router", () => ({
    Redirect: ({href}: {href: string}) => {
        mockRedirect(href);
        return null;
    },
    useLocalSearchParams: () => mockParams,
}));

const dev: Profile = {id: "dev_1", environmentId: "dev", accountId: 1, username: "rin"};
const ganymede: Profile = {id: "ganymede_2", environmentId: "ganymede", accountId: 2, username: "kaz"};

beforeEach(() => {
    mockRedirect.mockClear();
    mockParams = {};
    useProfileStore.setState({profiles: [dev, ganymede], activeProfileId: dev.id});
});

it("switches to the widget's account before opening its plays", async () => {
    mockParams = {account: ganymede.id};
    await render(<OpenIidxPlaysFromWidget/>);

    expect(useProfileStore.getState().activeProfileId).toBe(ganymede.id);
    expect(mockRedirect).toHaveBeenLastCalledWith("/main/iidx/plays");
});

it("keeps the active account when the widget's account is unknown", async () => {
    mockParams = {account: "nageki_9"};
    await render(<OpenIidxPlaysFromWidget/>);

    expect(useProfileStore.getState().activeProfileId).toBe(dev.id);
});

it("opens the start screen when nobody is signed in", async () => {
    useProfileStore.setState({profiles: [], activeProfileId: null});
    await render(<OpenIidxPlaysFromWidget/>);

    expect(mockRedirect).toHaveBeenLastCalledWith("/");
});
