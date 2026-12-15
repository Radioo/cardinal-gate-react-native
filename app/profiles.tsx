import {Pressable, ScrollView, View} from "react-native";
import {router, Stack} from "expo-router";
import {Check, Trash2, UserPlus} from "lucide-react-native";
import Logo from "@/assets/svg/Logo";
import {Button} from "@/components/ui/button";
import {Text} from "@/components/ui/text";
import {Icon} from "@/components/ui/icon";
import useProfiles from "@/hooks/useProfiles";
import useActiveProfile from "@/hooks/useActiveProfile";
import useTheme from "@/hooks/useTheme";
import {getEnvironment} from "@/constants/environments";
import {removeProfile, switchProfile} from "@/services/profiles";
import {displayMessage} from "@/lib/notifications";
import {MessageSeverity} from "@/enums/message-severity";
import {hexToRgba} from "@/lib/color-utils";
import {webStyle} from "@/lib/web-style";
import {Profile} from "@/types/profile";

const WIDTH_CLASSES = "w-1/2 min-w-[300px] max-w-[400px]";

export default function ProfilesScreen() {
    const profiles = useProfiles();
    const activeProfile = useActiveProfile();
    const theme = useTheme();

    const open = (profile: Profile) => {
        switchProfile(profile.id);
        router.replace("/main/home");
    };

    const remove = async (profile: Profile) => {
        try {
            await removeProfile(profile.id);
        } catch (error) {
            displayMessage(MessageSeverity.ERROR, error instanceof Error ? error.message : "Failed to remove account");
        }
    };

    return (
        <>
            <Stack.Screen options={{headerShown: false, gestureEnabled: false}}/>
            <ScrollView contentContainerClassName="flex-grow justify-center items-center gap-5 py-10">
                <Logo width="40%" height={160}/>
                <Text className="text-xl font-bold">Accounts</Text>
                <View className={`gap-2.5 ${WIDTH_CLASSES}`}>
                    {profiles.map((profile) => {
                        const isActive = profile.id === activeProfile?.id;
                        return (
                            <View
                                key={profile.id}
                                className={`flex-row items-center border ${isActive ? "border-primary" : "border-border"}`}
                                style={{backgroundColor: isActive ? hexToRgba(theme.primary, 0.12) : theme.background}}
                            >
                                <Pressable
                                    onPress={() => open(profile)}
                                    className="flex-1 flex-row items-center gap-2.5 p-2.5"
                                    style={webStyle({cursor: "pointer"})}
                                    accessibilityRole="button"
                                    accessibilityLabel={`Use ${profile.username} on ${getEnvironment(profile.environmentId)?.name}`}
                                >
                                    <View className="flex-1">
                                        <Text className="text-base font-bold">{profile.username}</Text>
                                        <Text className="text-sm" style={{color: hexToRgba(theme.text, 0.6)}}>
                                            {getEnvironment(profile.environmentId)?.name}
                                        </Text>
                                    </View>
                                    {isActive && <Check size={20} color={theme.primary}/>}
                                </Pressable>
                                <Pressable
                                    onPress={() => remove(profile)}
                                    hitSlop={8}
                                    className="p-2.5"
                                    style={webStyle({cursor: "pointer"})}
                                    accessibilityRole="button"
                                    accessibilityLabel={`Remove ${profile.username}`}
                                >
                                    <Trash2 size={20} color={theme.text}/>
                                </Pressable>
                            </View>
                        );
                    })}
                </View>
                <Button className={`h-10 px-2.5 flex-row gap-2 ${WIDTH_CLASSES}`} onPress={() => router.push("/login")}>
                    <Icon as={UserPlus} size={18} className="text-primary-foreground"/>
                    <Text className="font-bold">Add account</Text>
                </Button>
            </ScrollView>
        </>
    );
}
