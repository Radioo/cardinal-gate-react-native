import {router} from "expo-router";
import {getActiveProfile, removeProfile} from "@/services/profiles";
import {useEffect} from "react";
import FullScreenLoader from "@/components/shared/feedback/FullScreenLoader";
import {displayMessage} from "@/lib/notifications";
import {MessageSeverity} from "@/enums/message-severity";

export default function Logout() {
    useEffect(() => {
        (async () => {
            try {
                const profile = getActiveProfile();
                if (profile) await removeProfile(profile.id);
            } catch (error) {
                displayMessage(MessageSeverity.ERROR, error instanceof Error ? error.message : "Failed to log out");
            } finally {
                // The root route picks the remaining accounts or the login screen.
                router.replace("/");
            }
        })();
    }, []);

    return (
        <FullScreenLoader/>
    )
}
