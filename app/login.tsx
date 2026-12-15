import {ScrollView, type TextInputInstance, useWindowDimensions, View} from "react-native";
import InlineSpinner from "@/components/shared/feedback/InlineSpinner";
import {useRef, useState} from "react";
import Logo from "@/assets/svg/Logo";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {Text} from "@/components/ui/text";
import {router, Stack} from "expo-router";
import * as Device from "expo-device";
import {LoginResponse} from "@/types/login-response";
import {fetchApi} from "@/services/api";
import {displayMessage} from "@/lib/notifications";
import {MessageSeverity} from "@/enums/message-severity";
import {addProfile} from "@/services/profiles";
import {DEFAULT_ENVIRONMENT_ID, ENVIRONMENTS, EnvironmentId, getApiUrl, getEnvironment} from "@/constants/environments";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import useProfiles from "@/hooks/useProfiles";
import useActiveProfile from "@/hooks/useActiveProfile";

const LOGO_HEIGHT_SHARE = 0.25;

export default function LoginScreen() {
    const {height: windowHeight} = useWindowDimensions();
    const passwordRef = useRef<TextInputInstance>(null);
    const totpRef = useRef<TextInputInstance>(null);
    const [loading, setLoading] = useState(false);
    const activeProfile = useActiveProfile();
    const [environmentId, setEnvironmentId] = useState<EnvironmentId>(activeProfile?.environmentId ?? DEFAULT_ENVIRONMENT_ID);
    const profiles = useProfiles();
    const environment = getEnvironment(environmentId) ?? ENVIRONMENTS[0];
    const [form, setForm] = useState({
        username: "",
        password: "",
        totpCode: "",
    });

    const handleInputChange = (field: keyof typeof form, value: string) => {
        setForm(prevForm => ({
            ...prevForm,
            [field]: value
        }));
    };

    const login = async () => {
        setLoading(true);

        try {
            const response = await fetchApi<LoginResponse>(`${getApiUrl(environment)}/api2/authorize`, {
                method: "POST",
                body: JSON.stringify({
                    username: form.username,
                    password: form.password,
                    totp_code: form.totpCode,
                    device_name: Device.deviceName || "Unknown device",
                }),
            }, {skipAuth: true, skipRootUrl: true});

            await addProfile({
                environmentId: environment.id,
                accountId: response.account_id,
                username: form.username,
                token: response.token,
            });
            router.replace("/main/home");
        } catch (error) {
            displayMessage(MessageSeverity.ERROR, error instanceof Error ? error.message : "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />
            <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerClassName="grow justify-center items-center gap-10 py-10"
            >
                <Logo width="50%" height={windowHeight * LOGO_HEIGHT_SHARE}/>
                <View className="w-1/2 min-w-[300px] max-w-[400px] gap-4">
                    <View className="gap-1.5">
                        <Text nativeID="environment-label" variant="small" className="text-muted-foreground">Environment</Text>
                        <Select
                            value={{value: environment.id, label: environment.name}}
                            onValueChange={(option) => {
                                if (option) setEnvironmentId(option.value as EnvironmentId);
                            }}
                        >
                            <SelectTrigger aria-labelledby="environment-label">
                                <SelectValue placeholder="Environment"/>
                            </SelectTrigger>
                            <SelectContent>
                                {ENVIRONMENTS.map((env) => (
                                    <SelectItem key={env.id} value={env.id} label={env.name}/>
                                ))}
                            </SelectContent>
                        </Select>
                    </View>
                    <View className="gap-1.5">
                        <Text nativeID="username-label" variant="small" className="text-muted-foreground">Username or email</Text>
                        <Input value={form.username}
                               aria-labelledby="username-label"
                               onChangeText={(text) => handleInputChange("username", text)}
                               autoCapitalize="none"
                               textContentType="username"
                               returnKeyType="next"
                               onSubmitEditing={() => passwordRef.current?.focus()}
                               blurOnSubmit={false}
                        />
                    </View>
                    <View className="gap-1.5">
                        <Text nativeID="password-label" variant="small" className="text-muted-foreground">Password</Text>
                        <Input ref={passwordRef}
                               aria-labelledby="password-label"
                               value={form.password}
                               onChangeText={(text) => handleInputChange("password", text)}
                               autoCapitalize="none"
                               textContentType="password"
                               secureTextEntry={true}
                               returnKeyType="next"
                               onSubmitEditing={() => totpRef.current?.focus()}
                               blurOnSubmit={false}
                        />
                    </View>
                    <View className="gap-1.5">
                        <Text nativeID="totp-label" variant="small" className="text-muted-foreground">TOTP code</Text>
                        <Input ref={totpRef}
                               aria-labelledby="totp-label"
                               value={form.totpCode}
                               onChangeText={(text) => handleInputChange("totpCode", text)}
                               placeholder="Only if enabled"
                               autoCapitalize="none"
                               keyboardType="number-pad"
                               textContentType="oneTimeCode"
                               returnKeyType="go"
                               onSubmitEditing={login}
                        />
                    </View>
                    <Button
                        className="h-10 px-2.5 mt-2"
                        disabled={loading}
                        onPress={login}
                    >
                        {loading ? (
                            <InlineSpinner />
                        ) : (
                            <Text className="font-bold">Login</Text>
                        )}
                    </Button>
                    {profiles.length > 0 && (
                        <Button
                            variant="ghost"
                            className="h-10 px-2.5"
                            disabled={loading}
                            onPress={() => router.replace("/profiles")}
                        >
                            <Text>Back to saved accounts</Text>
                        </Button>
                    )}
                </View>
            </ScrollView>
        </>
    );
}
