import FullScreenLoader from "@/components/shared/feedback/FullScreenLoader";
import ErrorScreen from "@/components/shared/feedback/ErrorScreen";
import {Image} from "expo-image";
import {memo} from "react";
import {ImageStyle, StyleProp} from "react-native";
import useAuthHeaders from "@/hooks/queries/useAuthHeaders";
import {isApiOrigin} from "@/services/url";

type ApiImageProps = {
    url: string;
    contentFit?: "contain" | "cover" | "fill" | "none" | "scale-down";
    style?: StyleProp<ImageStyle>;
}

const ApiImageInner =({url, contentFit, style}: ApiImageProps) => {
    const headersQuery = useAuthHeaders();
    const needsAuth = isApiOrigin(url);

    if (needsAuth && headersQuery.isPending) {
        return <FullScreenLoader/>;
    }

    if (needsAuth && headersQuery.isError) {
        return <ErrorScreen error={headersQuery.error} onRetry={headersQuery.refetch}/>;
    }

    return (
        <Image source={{
            uri: url,
            headers: needsAuth ? headersQuery.data : undefined,
        }}
               contentFit={contentFit}
               style={style}
        />
    )
}

export default memo(ApiImageInner);
