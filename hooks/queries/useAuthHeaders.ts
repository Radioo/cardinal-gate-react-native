import {useQuery} from "@tanstack/react-query";
import {buildAuthHeaders} from "@/services/auth-headers";
import useActiveProfile from "@/hooks/useActiveProfile";

export default function useAuthHeaders() {
    const profileId = useActiveProfile()?.id ?? null;

    return useQuery({
        queryKey: ["authHeaders", profileId],
        queryFn: () => buildAuthHeaders(profileId),
        staleTime: Infinity,
    });
}
