import React from "react";
import {render} from "@testing-library/react-native";

import {useThemeStore} from "@/store/theme";
import {useColorScheme} from "@/hooks/useColorScheme.web";

Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: jest.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
    })),
});

function TestComponent({onResult}: {onResult: (scheme: string | null | undefined) => void}) {
    const colorScheme = useColorScheme();
    React.useEffect(() => {
        onResult(colorScheme);
    }, [colorScheme, onResult]);
    return React.createElement("Text", null, String(colorScheme));
}

describe("useColorScheme", () => {
    it("prefers the chosen theme over the system one", async () => {
        useThemeStore.setState({appearance: "dark"});
        let capturedScheme: string | null | undefined;
        await render(
            React.createElement(TestComponent, {
                onResult: (scheme: string | null | undefined) => { capturedScheme = scheme; },
            })
        );
        expect(capturedScheme).toBe("dark");
        useThemeStore.setState({appearance: "system"});
    });

    it("returns light initially before hydration", async () => {
        let capturedScheme: string | null | undefined;
        await render(
            React.createElement(TestComponent, {
                onResult: (scheme: string | null | undefined) => { capturedScheme = scheme; },
            })
        );
        expect(capturedScheme).toBe("light");
    });
});
