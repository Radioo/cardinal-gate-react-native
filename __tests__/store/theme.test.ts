import AsyncStorage from "@react-native-async-storage/async-storage";
import {useThemeStore} from "@/store/theme";

jest.mock("@react-native-async-storage/async-storage", () =>
    require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);

describe("useThemeStore", () => {
    beforeEach(async () => {
        await AsyncStorage.clear();
        useThemeStore.setState({primaryColor: "#f28b28"});
    });

    it("updates primary color via setPrimaryColor", () => {
        const {setPrimaryColor} = useThemeStore.getState();
        setPrimaryColor("#ff0000");
        expect(useThemeStore.getState().primaryColor).toBe("#ff0000");
    });

    it("saves the chosen colour so it survives a restart", async () => {
        useThemeStore.getState().setPrimaryColor("#00ff00");
        await new Promise(resolve => setImmediate(resolve));
        const saved = JSON.parse((await AsyncStorage.getItem("theme-storage"))!);
        expect(saved.state.primaryColor).toBe("#00ff00");
    });

    it("restores the saved colour on launch", async () => {
        await AsyncStorage.setItem("theme-storage", JSON.stringify({state: {primaryColor: "#123456"}, version: 0}));
        await useThemeStore.persist.rehydrate();
        expect(useThemeStore.getState().primaryColor).toBe("#123456");
        expect(useThemeStore.getState().appearance).toBe("system");
    });
});
