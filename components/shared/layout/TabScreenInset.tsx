import {useContext} from "react";
import {Platform, View, type ViewProps} from "react-native";
import {SafeAreaInsetsContext} from "react-native-safe-area-context";

type Edge = "top" | "bottom";

type TabScreenInsetProps = ViewProps & {
    edges: Edge[];
};

/**
 * Keeps the fixed (non-scrolling) content of a game tab screen clear of the
 * system bars on iOS.
 *
 * On iOS 26 the header and the tab bar are Liquid Glass and float over the
 * screen. expo-router's native tabs give every iOS tab screen its own
 * safe-area provider, so its insets are exactly what the bars cover (0 where a
 * bar is opaque and the screen already sits next to it). Android and web lay
 * tab screens out between the bars, so nothing is added there.
 *
 * Scroll views don't need this: give them contentInsetAdjustmentBehavior="automatic"
 * so their content can scroll under the glass.
 */
export default function TabScreenInset({edges, style, ...props}: TabScreenInsetProps) {
    // Read the context directly (not useSafeAreaInsets) so a missing provider,
    // as in unit tests, means no inset instead of a crash.
    const insets = useContext(SafeAreaInsetsContext);
    const isIos = Platform.OS === "ios" && insets !== null;

    return (
        <View
            {...props}
            style={[
                {
                    paddingTop: isIos && edges.includes("top") ? insets!.top : 0,
                    paddingBottom: isIos && edges.includes("bottom") ? insets!.bottom : 0,
                },
                style,
            ]}
        />
    );
}
