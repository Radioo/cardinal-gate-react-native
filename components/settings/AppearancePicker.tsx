import {Pressable, View} from "react-native";
import {Monitor, Moon, Sun, type LucideIcon} from "lucide-react-native";
import {Text} from "@/components/ui/text";
import useTheme from "@/hooks/useTheme";
import {webStyle} from "@/lib/web-style";
import {useThemeStore, type Appearance} from "@/store/theme";

const OPTIONS: {value: Appearance; label: string; Icon: LucideIcon}[] = [
    {value: "system", label: "System", Icon: Monitor},
    {value: "light", label: "Light", Icon: Sun},
    {value: "dark", label: "Dark", Icon: Moon},
];

export default function AppearancePicker() {
    const theme = useTheme();
    const {appearance, setAppearance} = useThemeStore();

    return (
        <View accessibilityRole="radiogroup" accessibilityLabel="Theme" className="flex-row gap-2">
            {OPTIONS.map(({value, label, Icon}) => {
                const selected = value === appearance;
                return (
                    <Pressable
                        key={value}
                        accessibilityRole="radio"
                        accessibilityLabel={label}
                        accessibilityState={{checked: selected}}
                        aria-checked={selected}
                        onPress={() => setAppearance(value)}
                        className="flex-1 flex-row items-center justify-center gap-2 border h-11 px-2"
                        style={[
                            {borderColor: theme.primary, backgroundColor: theme.primarySurface},
                            !selected && {borderColor: "transparent", backgroundColor: "transparent"},
                            webStyle({cursor: "pointer"}),
                        ]}
                    >
                        <Icon size={18} color={selected ? theme.primary : theme.icon}/>
                        <Text className="text-[14px] leading-5 font-semibold">{label}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}
