import {View} from "react-native";
import {Card} from "@/components/ui/card";
import {Text} from "@/components/ui/text";
import useTheme from "@/hooks/useTheme";

export type Stat = {
    label: string;
    value: string;
    detail?: string;
};

export default function StatGrid({stats}: {stats: Stat[]}) {
    const theme = useTheme();

    return (
        <View className="flex-row flex-wrap">
            {stats.map(({label, value, detail}) => (
                <View key={label} className="w-1/2 p-1">
                    <Card className="flex-1 gap-0.5 px-3 py-2.5 shadow-none">
                        <Text className="text-[12px] leading-4" style={{color: theme.icon}}>{label}</Text>
                        <Text className="font-mono font-bold text-xl leading-7">{value}</Text>
                        {detail ? <Text className="text-[12px] leading-4" style={{color: theme.icon}}>{detail}</Text> : null}
                    </Card>
                </View>
            ))}
        </View>
    );
}
