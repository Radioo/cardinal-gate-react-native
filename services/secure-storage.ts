import * as SecureStore from "expo-secure-store";
import {Platform} from "react-native";

const READABLE_WHILE_LOCKED: SecureStore.SecureStoreOptions = {keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK};

export async function saveSecureValue(key: string, value: string): Promise<void> {
    if(Platform.OS === "web") {
        localStorage.setItem(key, value);
        return;
    }

    await SecureStore.setItemAsync(key, value, READABLE_WHILE_LOCKED);
}

export async function getSecureValue(key: string): Promise<string | null> {
    if(Platform.OS === "web") {
        return localStorage.getItem(key);
    }

    return await SecureStore.getItemAsync(key);
}

export async function clearSecureValue(key: string): Promise<void> {
    if(Platform.OS === "web") {
        localStorage.removeItem(key);
        return;
    }

    await SecureStore.deleteItemAsync(key);
}

export async function makeReadableWhileLocked(key: string): Promise<void> {
    if (Platform.OS !== "ios") return;

    const value = await getSecureValue(key);
    if (value !== null) await saveSecureValue(key, value);
}
