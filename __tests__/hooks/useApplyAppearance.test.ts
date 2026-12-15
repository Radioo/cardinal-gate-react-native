import {Appearance} from "react-native";
import {act, renderHook} from "@testing-library/react-native";
import useApplyAppearance from "@/hooks/useApplyAppearance";
import {useThemeStore} from "@/store/theme";

describe("useApplyAppearance", () => {
    it("overrides the system theme and returns to it", async () => {
        const setColorScheme = jest.spyOn(Appearance, "setColorScheme").mockImplementation(() => {});
        useThemeStore.setState({appearance: "dark"});
        await renderHook(() => useApplyAppearance());
        expect(setColorScheme).toHaveBeenLastCalledWith("dark");
        await act(async () => useThemeStore.getState().setAppearance("system"));
        expect(setColorScheme).toHaveBeenLastCalledWith("auto");
        setColorScheme.mockRestore();
    });
});
