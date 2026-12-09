import {View} from "react-native";
import {Text} from "@/components/ui/text";
import {Button} from "@/components/ui/button";
import useTheme from "@/hooks/useTheme";
import ModalBase from "@/components/shared/modal/ModalBase";

type ConfirmModalProps = {
    visible: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => void;
    onCancel: () => void;
    destructive?: boolean;
};

export default function ConfirmModal({visible, title, message, confirmLabel, onConfirm, onCancel, destructive = false}: ConfirmModalProps) {
    const theme = useTheme();

    return (
        <ModalBase visible={visible} onRequestClose={onCancel}>
            <View className="w-full p-5 gap-2.5" style={{backgroundColor: theme.background}}>
                <Text className="text-base font-semibold leading-6">{title}</Text>
                <Text className="text-sm leading-5 text-muted-foreground">{message}</Text>
                <View className="flex-row justify-end gap-2.5 mt-2">
                    <Button variant="outline" className="h-10 px-4" onPress={onCancel}>
                        <Text>Cancel</Text>
                    </Button>
                    <Button variant={destructive ? "destructive" : "default"} className="h-10 px-4" onPress={onConfirm}>
                        <Text className="font-bold">{confirmLabel}</Text>
                    </Button>
                </View>
            </View>
        </ModalBase>
    );
}
