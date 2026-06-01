import { useQuery } from "@tanstack/react-query";
import { usersApi } from "../api/usersApi";

export function useWatchedFilms(username: string | undefined) {
    return useQuery({
        queryKey: ["users", username, "watched"],
        queryFn: () => usersApi.getWatched(username!),
        enabled: !!username,
        staleTime: 1000 * 60,
    });
}
