import {QueryClient} from "@tanstack/react-query";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    addProfile,
    getActiveApiUrl,
    getActiveProfile,
    getProfiles,
    getProfileToken,
    initProfiles,
    removeProfile,
    requireActiveApiUrl,
    resetProfilesInitForTests,
    switchProfile,
    syncProfileUsername,
} from "@/services/profiles";
import {useProfileStore} from "@/store/profiles";
import {clearProfiles, makeProfile, setProfiles} from "../helpers/profiles";

const mockStorage = new Map<string, string>();
const mockMakeReadable = jest.fn(async (_key: string) => undefined);

jest.mock("@/services/secure-storage", () => ({
    saveSecureValue: jest.fn(async (key: string, value: string) => { mockStorage.set(key, value); }),
    getSecureValue: jest.fn(async (key: string) => mockStorage.get(key) ?? null),
    makeReadableWhileLocked: (key: string) => mockMakeReadable(key),
    clearSecureValue: jest.fn(async (key: string) => { mockStorage.delete(key); }),
}));

function makeClient() {
    const client = new QueryClient();
    jest.spyOn(client, "removeQueries");
    return client;
}

beforeEach(() => {
    mockStorage.clear();
    mockMakeReadable.mockClear();
    clearProfiles();
    resetProfilesInitForTests();
});

describe("addProfile", () => {
    it("saves the token under a per-profile key and makes the profile active", async () => {
        const client = makeClient();
        const profile = await addProfile({environmentId: "ganymede", accountId: 7, username: "alice", token: "t1"}, client);

        expect(profile.id).toBe("ganymede_7");
        expect(mockStorage.get("TOKEN_ganymede_7")).toBe("t1");
        expect(getActiveProfile()).toEqual(profile);
        expect(client.removeQueries).toHaveBeenCalled();
    });

    it("replaces the saved profile when the same account logs in again", async () => {
        const client = makeClient();
        await addProfile({environmentId: "dev", accountId: 1, username: "alice", token: "old"}, client);
        await addProfile({environmentId: "dev", accountId: 1, username: "alice@example.com", token: "new"}, client);

        expect(getProfiles()).toHaveLength(1);
        expect(getProfiles()[0].username).toBe("alice@example.com");
        expect(await getProfileToken("dev_1")).toBe("new");
    });

    it("keeps the same account on different environments apart", async () => {
        const client = makeClient();
        await addProfile({environmentId: "dev", accountId: 1, username: "alice", token: "a"}, client);
        await addProfile({environmentId: "nageki", accountId: 1, username: "alice", token: "b"}, client);

        expect(getProfiles().map((p) => p.id)).toEqual(["dev_1", "nageki_1"]);
    });
});

describe("active profile API URL", () => {
    it("appends the shared API path to the environment host", () => {
        setProfiles([makeProfile("nageki", 3)]);
        expect(getActiveApiUrl()).toBe("https://nageki-cg.net/api/old_api");
        expect(requireActiveApiUrl()).toBe("https://nageki-cg.net/api/old_api");
    });

    it("is null without an active profile, and require throws", () => {
        setProfiles([makeProfile("dev", 1)], null);
        expect(getActiveApiUrl()).toBeNull();
        expect(() => requireActiveApiUrl()).toThrow(/No active profile/);
    });

    it("ignores profiles whose environment is not in this build", () => {
        setProfiles([{id: "gone_1", environmentId: "gone" as never, accountId: 1, username: "x"}]);
        expect(getActiveProfile()).toBeNull();
        expect(getProfiles()).toEqual([]);
    });
});

describe("switchProfile", () => {
    it("changes the active profile and clears cached queries", () => {
        const client = makeClient();
        setProfiles([makeProfile("dev", 1), makeProfile("ganymede", 2)], "dev_1");

        switchProfile("ganymede_2", client);

        expect(getActiveProfile()?.id).toBe("ganymede_2");
        expect(client.removeQueries).toHaveBeenCalled();
    });
});

describe("removeProfile", () => {
    it("deletes the token, forgets the profile and clears the active selection", async () => {
        const client = makeClient();
        mockStorage.set("TOKEN_dev_1", "t");
        setProfiles([makeProfile("dev", 1), makeProfile("ganymede", 2)], "dev_1");

        await removeProfile("dev_1", client);

        expect(mockStorage.has("TOKEN_dev_1")).toBe(false);
        expect(getProfiles().map((p) => p.id)).toEqual(["ganymede_2"]);
        expect(getActiveProfile()).toBeNull();
        expect(client.removeQueries).toHaveBeenCalled();
    });

    it("leaves the active profile and its cache alone when removing another", async () => {
        const client = makeClient();
        setProfiles([makeProfile("dev", 1), makeProfile("ganymede", 2)], "dev_1");

        await removeProfile("ganymede_2", client);

        expect(getActiveProfile()?.id).toBe("dev_1");
        expect(client.removeQueries).not.toHaveBeenCalled();
    });
});

describe("syncProfileUsername", () => {
    it("updates the stored username", () => {
        setProfiles([makeProfile("dev", 1, "alice@example.com")]);
        syncProfileUsername("dev_1", "alice");
        expect(getActiveProfile()?.username).toBe("alice");
    });
});

describe("initProfiles", () => {
    it("migrates the legacy token into an active Dev profile", async () => {
        mockStorage.set("TOKEN", "legacy-token");

        await initProfiles();

        expect(getActiveProfile()).toMatchObject({id: "dev_legacy", environmentId: "dev"});
        expect(mockStorage.get("TOKEN_dev_legacy")).toBe("legacy-token");
        expect(mockStorage.has("TOKEN")).toBe(false);
    });

    it("drops the legacy token without migrating when profiles already exist", async () => {
        mockStorage.set("TOKEN", "legacy-token");
        setProfiles([makeProfile("nageki", 2)]);

        await initProfiles();

        expect(getProfiles().map((p) => p.id)).toEqual(["nageki_2"]);
        expect(mockStorage.has("TOKEN")).toBe(false);
    });

    it("makes every saved login readable while locked, and starts even if one fails", async () => {
        setProfiles([makeProfile("dev", 1), makeProfile("ganymede", 2)]);
        mockMakeReadable.mockRejectedValueOnce(new Error("phone is locked"));

        await expect(initProfiles()).resolves.toBeUndefined();

        expect(mockMakeReadable.mock.calls).toEqual([["TOKEN_dev_1"], ["TOKEN_ganymede_2"]]);
    });

    it("does nothing without a legacy token", async () => {
        await initProfiles();
        expect(useProfileStore.getState().profiles).toEqual([]);
    });

    it("rejects when saved profiles cannot be loaded, and can be retried", async () => {
        const getItem = jest.spyOn(AsyncStorage, "getItem").mockRejectedValueOnce(new Error("storage offline"));
        const hasHydrated = jest.spyOn(useProfileStore.persist, "hasHydrated");
        hasHydrated.mockReturnValueOnce(false).mockReturnValueOnce(false);

        await expect(initProfiles()).rejects.toThrow("storage offline");

        hasHydrated.mockRestore();
        getItem.mockRestore();
        await expect(initProfiles()).resolves.toBeUndefined();
    });
});
