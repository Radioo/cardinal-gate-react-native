import {ReactNode} from "react";
import {StyleProp, View, ViewStyle} from "react-native";
import useTheme from "@/hooks/useTheme";
import {getDividerColor} from "@/lib/color-utils";

type ListRowProps = {
    children: ReactNode;
    style?: StyleProp<ViewStyle>;
};

export default function ListRow({children, style}: ListRowProps) {
    const theme = useTheme();

    return (
        <View
            style={[
                {
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                    borderBottomWidth: 1,
                    borderBottomColor: getDividerColor(theme.text, theme.scheme === "dark"),
                },
                style,
            ]}
        >
            {children}
        </View>
    );
}
