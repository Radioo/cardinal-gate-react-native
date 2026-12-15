import {ReactElement, useState} from "react";
import {Platform, View} from "react-native";
import {useIsFocused} from "expo-router";
import {UseQueryResult} from "@tanstack/react-query";
import PaginatedPlaysList from "@/components/shared/layout/PaginatedPlaysList";
import {TABLET_MIN_SIDE} from "@/constants/layout";
import useDesktopLayout from "@/hooks/useDesktopLayout";
import useSettledSize from "@/hooks/useSettledSize";
import useTabScreenInsets from "@/hooks/useTabScreenInsets";
import {fitPlays, getPageAfterResize, type PlaysFit} from "@/lib/plays-per-page";

type PlaysResponse<T> = {
    plays: T[];
    pages: number;
}

type PlaysPageProps<T> = {
    usePlaysQuery: (page: number, perPage?: number) => UseQueryResult<PlaysResponse<T>>;
    renderItem: (play: T) => ReactElement;
    renderSkeleton: (index: number) => ReactElement;
}

function PagedPlays<T>({usePlaysQuery, renderItem, renderSkeleton, fit}: PlaysPageProps<T> & {fit?: PlaysFit}) {
    const perPage = fit?.perPage;
    const [position, setPosition] = useState({page: 1, perPage});
    const page = position.perPage === perPage
        ? position.page
        : getPageAfterResize(position.page, position.perPage, perPage);
    const query = usePlaysQuery(page, perPage);
    const lastPage = query.data && !query.isPlaceholderData ? Math.max(1, query.data.pages) : page;
    const validPage = Math.min(page, lastPage);

    if (validPage !== position.page || perPage !== position.perPage) {
        setPosition({page: validPage, perPage});
    }

    return (
        <PaginatedPlaysList<T>
            query={query}
            page={page}
            fit={fit}
            onPageChange={(nextPage) => setPosition({page: nextPage, perPage})}
            renderItem={renderItem}
            renderSkeleton={renderSkeleton}
        />
    );
}

export default function PlaysPage<T>(props: PlaysPageProps<T>) {
    const {isLargeScreen} = useDesktopLayout();
    const insets = useTabScreenInsets();
    const isFocused = useIsFocused();
    const {size, onLayout} = useSettledSize({
        coveredHeight: insets.top + insets.bottom,
        paused: Platform.OS !== "web" && !isFocused,
    });
    const fillsScreen = isLargeScreen && size !== null && size.width >= TABLET_MIN_SIDE;

    return (
        <View testID="plays-area" className="flex-1" onLayout={onLayout}>
            {(!isLargeScreen || size) && (
                <PagedPlays {...props} fit={fillsScreen ? fitPlays(size) : undefined}/>
            )}
        </View>
    );
}
