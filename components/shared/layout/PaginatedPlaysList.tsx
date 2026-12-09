import {RefreshControl, useWindowDimensions, View} from "react-native";
import {ReactElement} from "react";
import Animated from "react-native-reanimated";
import {UseQueryResult} from "@tanstack/react-query";
import ErrorScreen from "@/components/shared/feedback/ErrorScreen";
import TabScreenInset from "@/components/shared/layout/TabScreenInset";
import Pagination from "@/components/shared/Pagination";
import usePullToRefresh from "@/hooks/usePullToRefresh";
import useSkeletonPulse from "@/hooks/useSkeletonPulse";

const MIN_CARD_WIDTH = 380;
const STALE_PAGE_OPACITY = 0.5;
const SKELETON_ROW_COUNT = 10;

export function getNumColumns(width: number): number {
    return Math.max(1, Math.floor(width / MIN_CARD_WIDTH));
}

type ListRow<T> = {kind: "play"; play: T} | {kind: "skeleton"; index: number};

type PaginatedPlaysListProps<T> = {
    query: UseQueryResult<{plays: T[]; pages: number}>;
    page: number;
    onPageChange: (page: number) => void;
    renderItem: (item: T) => ReactElement;
    renderSkeleton: (index: number) => ReactElement;
};

function skeletonRows<T>(count: number): ListRow<T>[] {
    return Array.from({length: count}, (_, index) => ({kind: "skeleton", index}));
}

export default function PaginatedPlaysList<T>({query, page, onPageChange, renderItem, renderSkeleton}: PaginatedPlaysListProps<T>) {
    const {refreshing, handleRefresh} = usePullToRefresh(query.refetch);
    const {width} = useWindowDimensions();
    const numColumns = getNumColumns(width);
    const loading = query.isPending;
    const skeleton = useSkeletonPulse(loading);

    if (query.isError) {
        return <ErrorScreen error={query.error} onRetry={query.refetch}/>;
    }

    const plays = query.data?.plays ?? [];
    const pages = query.data?.pages ?? 1;
    const rows: ListRow<T>[] = loading
        ? (skeleton.visible ? skeletonRows<T>(SKELETON_ROW_COUNT * numColumns) : [])
        : plays.map((play) => ({kind: "play", play}));

    return (
        <View className="flex-1">
            <Animated.FlatList
                key={`${numColumns}-${page}`}
                testID={loading ? "plays-skeleton" : "plays-list"}
                style={[
                    loading ? skeleton.pulseStyle : undefined,
                    query.isPlaceholderData ? {opacity: STALE_PAGE_OPACITY} : undefined,
                ]}
                data={rows}
                numColumns={numColumns}
                accessibilityLabel={loading ? "Loading plays" : undefined}
                contentInsetAdjustmentBehavior="automatic"
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh}/>}
                renderItem={({item}) => (
                    <View style={{flex: 1 / numColumns}}>
                        {item.kind === "play" ? renderItem(item.play) : renderSkeleton(item.index)}
                    </View>
                )}
            />
            <TabScreenInset edges={["bottom"]}>
                <Pagination
                    currentPage={page}
                    totalPages={pages}
                    onPageChange={onPageChange}
                    isLoading={loading}
                />
            </TabScreenInset>
        </View>
    );
}
