import { useQuery } from "@tanstack/react-query";
import { usersApi } from "../api/usersApi";

export function useUserProfile(username: string | undefined) {
    return useQuery({
        queryKey: ["user", username],
        queryFn: () => usersApi.getProfile(username!),
        enabled: !!username,
        staleTime: 1000 * 60 * 5,
    });
}
