import {keepPreviousData} from "@tanstack/react-query";
import useApiQuery from "@/hooks/queries/useApiQuery";
import {SdvxPlaysResponse} from "@/types/sdvx-plays-response";

export default function useSdvxPlays(page: number, perPage?: number) {
    return useApiQuery<SdvxPlaysResponse>(["sdvxPlays", page, perPage], `/api2/sdvx/plays?page=${page}${perPage ? `&per_page=${perPage}` : ""}`, {
        placeholderData: keepPreviousData,
    });
}
