import {ReactElement} from "react";
import {RefreshControl, ScrollView} from "react-native";
import {UseQueryResult} from "@tanstack/react-query";
import FullScreenLoader from "@/components/shared/feedback/FullScreenLoader";
import ErrorScreen from "@/components/shared/feedback/ErrorScreen";
import usePullToRefresh from "@/hooks/usePullToRefresh";

type ProfileLayoutProps<T> = {
    query: UseQueryResult<T>;
    children: (data: T) => ReactElement;
}

export default function ProfileLayout<T>({query, children}: ProfileLayoutProps<T>) {
    const {refreshing, handleRefresh} = usePullToRefresh(query.refetch);

    if (query.isPending) return <FullScreenLoader/>;
    if (query.isError) return <ErrorScreen error={query.error} onRetry={query.refetch}/>;

    return (
        <ScrollView contentInsetAdjustmentBehavior="automatic" refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh}/>}>
            {children(query.data)}
        </ScrollView>
    );
}
