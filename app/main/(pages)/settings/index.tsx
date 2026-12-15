import {useState} from "react";
import {Pressable, ScrollView, View} from "react-native";
import {ChevronRight} from "lucide-react-native";
import AppearancePicker from "@/components/settings/AppearancePicker";
import PageContent from "@/components/shared/layout/PageContent";
import PrimaryColorSetting from "@/components/shared/modal/PrimaryColorSetting";
import {Card} from "@/components/ui/card";
import {Text} from "@/components/ui/text";
import useTheme from "@/hooks/useTheme";
import {getDividerColor} from "@/lib/color-utils";
import {webStyle} from "@/lib/web-style";
import {useThemeStore} from "@/store/theme";

const PRESSED_OPACITY = 0.6;
const SWATCH_SIZE = 24;

export default function Settings() {
    const [colorPickerVisible, setColorPickerVisible] = useState(false);
    const theme = useTheme();
    const primaryColor = useThemeStore(state => state.primaryColor);
    const dividerColor = getDividerColor(theme.text, theme.scheme === "dark");

    return (
        <View className="flex-1">
            <PrimaryColorSetting visible={colorPickerVisible} onClose={() => setColorPickerVisible(false)}/>
            <ScrollView contentInsetAdjustmentBehavior="automatic">
                <PageContent>
                    <Card className="gap-0 py-0 shadow-none">
                        <View className="p-3 gap-3 border-b" style={{borderColor: dividerColor}}>
                            <Text className="font-semibold text-[15px] leading-5">Theme</Text>
                            <AppearancePicker/>
                        </View>
                        <Pressable
                            onPress={() => setColorPickerVisible(true)}
                            accessibilityRole="button"
                            accessibilityLabel="Primary color"
                            style={({pressed}) => [webStyle({cursor: "pointer"}), pressed && {opacity: PRESSED_OPACITY}]}
                        >
                            <View className="flex-row items-center gap-3 p-3">
                                <View className="flex-1 gap-0.5">
                                    <Text className="font-semibold text-[15px] leading-5">Primary color</Text>
                                    <Text className="text-[13px] leading-4" style={{color: theme.icon}}>
                                        Used for highlights, buttons and icons
                                    </Text>
                                </View>
                                <View
                                    testID="primary-color-swatch"
                                    className="border"
                                    style={{width: SWATCH_SIZE, height: SWATCH_SIZE, backgroundColor: primaryColor, borderColor: dividerColor}}
                                />
                                <ChevronRight size={16} color={theme.icon}/>
                            </View>
                        </Pressable>
                    </Card>
                </PageContent>
            </ScrollView>
        </View>
    );
}
