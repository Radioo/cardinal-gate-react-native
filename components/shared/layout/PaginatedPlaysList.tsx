import {RefreshControl, View} from "react-native";
import {ReactElement} from "react";
import Animated from "react-native-reanimated";
import {UseQueryResult} from "@tanstack/react-query";
import ErrorScreen from "@/components/shared/feedback/ErrorScreen";
import TabScreenInset from "@/components/shared/layout/TabScreenInset";
import Pagination from "@/components/shared/Pagination";
import useDesktopLayout from "@/hooks/useDesktopLayout";
import usePullToRefresh from "@/hooks/usePullToRefresh";
import useSkeletonPulse from "@/hooks/useSkeletonPulse";
import {getNumColumns, type PlaysFit} from "@/lib/plays-per-page";

const STALE_PAGE_OPACITY = 0.5;
const SKELETON_ROW_COUNT = 10;

const DIVIDER_CLIP_HEIGHT = 2;
const CLIPPED_CELL_STYLE = {overflow: "hidden"} as const;
const CLIPPED_DIVIDER_STYLE = {marginBottom: -DIVIDER_CLIP_HEIGHT};

type ListRow<T> = {kind: "play"; play: T} | {kind: "skeleton"; index: number};

type PaginatedPlaysListProps<T> = {
    query: UseQueryResult<{plays: T[]; pages: number}>;
    page: number;
    fit?: PlaysFit;
    onPageChange: (page: number) => void;
    renderItem: (item: T) => ReactElement;
    renderSkeleton: (index: number) => ReactElement;
};

function skeletonRows<T>(count: number): ListRow<T>[] {
    return Array.from({length: count}, (_, index) => ({kind: "skeleton", index}));
}

export default function PaginatedPlaysList<T>({query, page, fit, onPageChange, renderItem, renderSkeleton}: PaginatedPlaysListProps<T>) {
    const {refreshing, handleRefresh} = usePullToRefresh(query.refetch);
    const {contentWidth} = useDesktopLayout();
    const numColumns = getNumColumns(contentWidth);
    const loading = query.isPending;
    const skeleton = useSkeletonPulse(loading);

    if (query.isError) {
        return <ErrorScreen error={query.error} onRetry={query.refetch}/>;
    }

    const plays = query.data?.plays ?? [];
    const pages = query.data?.pages ?? 1;
    const rows: ListRow<T>[] = loading
        ? (skeleton.visible ? skeletonRows<T>(fit?.perPage ?? SKELETON_ROW_COUNT * numColumns) : [])
        : plays.map((play) => ({kind: "play", play}));

    const lastRowStart = Math.floor((rows.length - 1) / numColumns) * numColumns;

    return (
        <View className="flex-1">
            <Animated.FlatList
                key={`${loading ? "skeleton" : "plays"}-${numColumns}-${page}`}
                testID={loading ? "plays-skeleton" : "plays-list"}
                style={[
                    loading ? skeleton.pulseStyle : undefined,
                    query.isPlaceholderData ? {opacity: STALE_PAGE_OPACITY} : undefined,
                ]}
                contentContainerStyle={fit && {paddingTop: fit.topInset}}
                data={rows}
                numColumns={numColumns}
                accessibilityLabel={loading ? "Loading plays" : undefined}
                contentInsetAdjustmentBehavior="automatic"
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh}/>}
                renderItem={({item, index}) => {
                    const hidesDivider = fit !== undefined && index >= lastRowStart;
                    return (
                        <View testID="play-cell" style={[{flex: 1 / numColumns}, hidesDivider && CLIPPED_CELL_STYLE]}>
                            <View style={hidesDivider && CLIPPED_DIVIDER_STYLE}>
                                {item.kind === "play" ? renderItem(item.play) : renderSkeleton(item.index)}
                            </View>
                        </View>
                    );
                }}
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
