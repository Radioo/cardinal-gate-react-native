import {ReactElement, useState} from "react";
import {UseQueryResult} from "@tanstack/react-query";
import PaginatedPlaysList from "@/components/shared/layout/PaginatedPlaysList";

type PlaysResponse<T> = {
    plays: T[];
    pages: number;
}

type PlaysPageProps<T> = {
    usePlaysQuery: (page: number) => UseQueryResult<PlaysResponse<T>>;
    renderItem: (play: T) => ReactElement;
    renderSkeleton: (index: number) => ReactElement;
}

export default function PlaysPage<T>({usePlaysQuery, renderItem, renderSkeleton}: PlaysPageProps<T>) {
    const [page, setPage] = useState(1);
    const query = usePlaysQuery(page);

    return (
        <PaginatedPlaysList<T>
            query={query}
            page={page}
            onPageChange={setPage}
            renderItem={renderItem}
            renderSkeleton={renderSkeleton}
        />
    );
}
