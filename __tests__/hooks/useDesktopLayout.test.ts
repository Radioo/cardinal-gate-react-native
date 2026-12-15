import {Platform} from "react-native";
import {renderHook} from "@testing-library/react-native";
import useDesktopLayout from "@/hooks/useDesktopLayout";

let mockWidth = 400;
let mockHeight = 800;

jest.mock("react-native/Libraries/Utilities/useWindowDimensions", () => ({
    __esModule: true,
    default: () => ({width: mockWidth, height: mockHeight, scale: 1, fontScale: 1}),
}));

describe("useDesktopLayout", () => {
    it.each([
        ["web" as const, 1023, 800, {isDesktop: false, isLargeScreen: true, contentWidth: 1023}],
        ["web" as const, 1024, 500, {isDesktop: true, isLargeScreen: true, contentWidth: 784}],
        ["ios" as const, 1366, 1024, {isDesktop: false, isLargeScreen: true, contentWidth: 1366}],
        ["ios" as const, 744, 1133, {isDesktop: false, isLargeScreen: true, contentWidth: 744}],
        ["ios" as const, 402, 874, {isDesktop: false, isLargeScreen: false, contentWidth: 402}],
        ["android" as const, 874, 402, {isDesktop: false, isLargeScreen: false, contentWidth: 874}],
    ])("on %s at %ix%i", async (os, width, height, expected) => {
        const platform = jest.replaceProperty(Platform, "OS", os);
        mockWidth = width;
        mockHeight = height;
        const {result} = await renderHook(() => useDesktopLayout());
        expect(result.current).toEqual(expected);
        platform.restore();
    });
});
