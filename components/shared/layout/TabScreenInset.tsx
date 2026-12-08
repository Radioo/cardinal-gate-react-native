import {useContext} from "react";
import {Platform, View, type ViewProps} from "react-native";
import {SafeAreaInsetsContext} from "react-native-safe-area-context";

type Edge = "top" | "bottom";

type TabScreenInsetProps = ViewProps & {
    edges: Edge[];
};

export default function TabScreenInset({edges, style, ...props}: TabScreenInsetProps) {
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
