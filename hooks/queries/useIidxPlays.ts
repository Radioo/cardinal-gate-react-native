import {keepPreviousData, useQuery} from "@tanstack/react-query";
import {fetchApi} from "@/services/api";
import {IidxPlaysWireResponse, parseIidxPlays} from "@/lib/iidx-plays-wire";
import {IidxPlaysResponse} from "@/types/iidx-plays-response";

export default function useIidxPlays(page: number, perPage?: number) {
    return useQuery<IidxPlaysResponse>({
        queryKey: ["iidxPlays", page, perPage],
        queryFn: async () => {
            return parseIidxPlays(await fetchApi<IidxPlaysWireResponse>(`/api2/iidx/plays/${page}${perPage ? `?per_page=${perPage}` : ""}`));
        },
        staleTime: Infinity,
        placeholderData: keepPreviousData,
    });
}
