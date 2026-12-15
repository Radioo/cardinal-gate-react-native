import {Platform} from "react-native";
import * as SecureStore from "expo-secure-store";
import {SecureValue} from "@/enums/secure-value";
import {saveSecureValue, getSecureValue, clearSecureValue, makeReadableWhileLocked} from "@/services/secure-storage";

jest.mock("expo-secure-store", () => ({
    AFTER_FIRST_UNLOCK: "after-first-unlock",
    setItemAsync: jest.fn(),
    getItemAsync: jest.fn(),
    deleteItemAsync: jest.fn(),
}));

const mockSecureStore = SecureStore as jest.Mocked<typeof SecureStore>;

describe("secure-storage (native)", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        Platform.OS = "ios";
    });

    it("saveSecureValue makes the value readable while the phone is locked", async () => {
        await saveSecureValue(SecureValue.LEGACY_TOKEN, "token123");
        expect(mockSecureStore.setItemAsync).toHaveBeenCalledWith(SecureValue.LEGACY_TOKEN, "token123", {
            keychainAccessible: "after-first-unlock",
        });
    });

    it("getSecureValue delegates to SecureStore.getItemAsync", async () => {
        mockSecureStore.getItemAsync.mockResolvedValue("stored-token");
        const result = await getSecureValue(SecureValue.LEGACY_TOKEN);
        expect(result).toBe("stored-token");
        expect(mockSecureStore.getItemAsync).toHaveBeenCalledWith(SecureValue.LEGACY_TOKEN);
    });

    it("clearSecureValue delegates to SecureStore.deleteItemAsync", async () => {
        await clearSecureValue(SecureValue.LEGACY_TOKEN);
        expect(mockSecureStore.deleteItemAsync).toHaveBeenCalledWith(SecureValue.LEGACY_TOKEN);
    });

    it("makeReadableWhileLocked saves an existing value again with the new access", async () => {
        mockSecureStore.getItemAsync.mockResolvedValue("stored-token");
        await makeReadableWhileLocked("TOKEN_dev_1");
        expect(mockSecureStore.setItemAsync).toHaveBeenCalledWith("TOKEN_dev_1", "stored-token", {
            keychainAccessible: "after-first-unlock",
        });
    });

    it("makeReadableWhileLocked leaves missing values and Android alone", async () => {
        mockSecureStore.getItemAsync.mockResolvedValue(null);
        await makeReadableWhileLocked("TOKEN_dev_1");
        Platform.OS = "android";
        mockSecureStore.getItemAsync.mockResolvedValue("stored-token");
        await makeReadableWhileLocked("TOKEN_dev_1");
        expect(mockSecureStore.setItemAsync).not.toHaveBeenCalled();
    });
});

describe("secure-storage (web)", () => {
    const mockLocalStorage = {
        getItem: jest.fn(),
        setItem: jest.fn(),
        removeItem: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
        Platform.OS = "web";
        Object.defineProperty(global, "localStorage", {value: mockLocalStorage, writable: true});
    });

    it("saveSecureValue uses localStorage.setItem", async () => {
        await saveSecureValue(SecureValue.LEGACY_TOKEN, "web-token");
        expect(mockLocalStorage.setItem).toHaveBeenCalledWith(SecureValue.LEGACY_TOKEN, "web-token");
        expect(mockSecureStore.setItemAsync).not.toHaveBeenCalled();
    });

    it("getSecureValue uses localStorage.getItem", async () => {
        mockLocalStorage.getItem.mockReturnValue("web-stored");
        const result = await getSecureValue(SecureValue.LEGACY_TOKEN);
        expect(result).toBe("web-stored");
        expect(mockSecureStore.getItemAsync).not.toHaveBeenCalled();
    });

    it("clearSecureValue uses localStorage.removeItem", async () => {
        await clearSecureValue(SecureValue.LEGACY_TOKEN);
        expect(mockLocalStorage.removeItem).toHaveBeenCalledWith(SecureValue.LEGACY_TOKEN);
        expect(mockSecureStore.deleteItemAsync).not.toHaveBeenCalled();
    });
});
