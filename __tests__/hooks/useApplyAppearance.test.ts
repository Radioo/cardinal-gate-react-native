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

    it("leaves the system theme alone until it is enabled", async () => {
        const setColorScheme = jest.spyOn(Appearance, "setColorScheme").mockImplementation(() => {});
        useThemeStore.setState({appearance: "dark"});
        const {rerender} = await renderHook(({enabled}: {enabled: boolean}) => useApplyAppearance(enabled), {initialProps: {enabled: false}});
        expect(setColorScheme).not.toHaveBeenCalled();
        await rerender({enabled: true});
        expect(setColorScheme).toHaveBeenLastCalledWith("dark");
        setColorScheme.mockRestore();
    });
});
