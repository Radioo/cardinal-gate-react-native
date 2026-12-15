import {View, type ViewProps} from "react-native";
import useTabScreenInsets from "@/hooks/useTabScreenInsets";

type Edge = "top" | "bottom";

type TabScreenInsetProps = ViewProps & {
    edges: Edge[];
};

export default function TabScreenInset({edges, style, ...props}: TabScreenInsetProps) {
    const insets = useTabScreenInsets();

    return (
        <View
            {...props}
            style={[
                {
                    paddingTop: edges.includes("top") ? insets.top : 0,
                    paddingBottom: edges.includes("bottom") ? insets.bottom : 0,
                },
                style,
            ]}
        />
    );
}
