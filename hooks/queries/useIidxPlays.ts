import {keepPreviousData, useQuery} from "@tanstack/react-query";
import {fetchApi} from "@/services/api";
import {IidxPlay} from "@/types/iidx-play";
import {IidxPlaysResponse} from "@/types/iidx-plays-response";

type IidxPlaysWireResponse = Omit<IidxPlaysResponse, "plays"> & {
    plays: (Omit<IidxPlay, "title" | "recordedAt"> & {name: string; dts: string})[];
};

export default function useIidxPlays(page: number, perPage?: number) {
    return useQuery<IidxPlaysResponse>({
        queryKey: ["iidxPlays", page, perPage],
        queryFn: async () => {
            const wire = await fetchApi<IidxPlaysWireResponse>(`/api2/iidx/plays/${page}${perPage ? `?per_page=${perPage}` : ""}`);
            return {
                pages: wire.pages,
                plays: wire.plays.map(({name, dts, ...rest}) => ({...rest, title: name, recordedAt: dts})),
            };
        },
        staleTime: Infinity,
        placeholderData: keepPreviousData,
    });
}
