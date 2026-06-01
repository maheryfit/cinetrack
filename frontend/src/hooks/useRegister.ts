import { useMutation } from "@tanstack/react-query";
import { useAuth } from "./useAuth";

interface RegisterVariables {
    username: string;
    email: string;
    password: string;
    gender?: string;
    birth_date?: string;
}

export function useRegister() {
    const { register } = useAuth();

    return useMutation<void, Error, RegisterVariables>({
        mutationFn: ({ username, email, password, gender, birth_date }) =>
            register(username, email, password, gender, birth_date),
    });
}
