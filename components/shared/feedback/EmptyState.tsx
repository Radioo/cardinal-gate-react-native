import {View} from "react-native";
import {Text} from "@/components/ui/text";

export default function EmptyState() {
    return (
        <View className="flex-1 justify-center items-center">
            <Text className="text-base leading-6">No data</Text>
        </View>
    );
}
