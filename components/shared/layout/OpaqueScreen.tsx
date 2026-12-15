import {ReactNode} from "react";
import {View} from "react-native";
import GradientBackground from "@/components/shared/GradientBackground";
import useTheme from "@/hooks/useTheme";

export default function OpaqueScreen({children}: {children: ReactNode}) {
    const theme = useTheme();

    return (
        <View testID="opaque-screen" style={{flex: 1, backgroundColor: theme.background}}>
            <GradientBackground/>
            {children}
        </View>
    );
}
