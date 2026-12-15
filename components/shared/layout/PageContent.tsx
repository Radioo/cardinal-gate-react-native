import {ReactNode} from "react";
import {View} from "react-native";
import {MAX_CONTENT_WIDTH} from "@/constants/layout";

export default function PageContent({children}: {children: ReactNode}) {
    return (
        <View className="w-full self-center p-3" style={{maxWidth: MAX_CONTENT_WIDTH}}>
            {children}
        </View>
    );
}
