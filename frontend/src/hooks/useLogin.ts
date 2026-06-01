import { useMutation } from "@tanstack/react-query";
import { useAuth } from "./useAuth";

interface LoginVariables {
    email: string;
    password: string;
}

export function useLogin() {
    const { login } = useAuth();

    return useMutation<void, Error, LoginVariables>({
        mutationFn: ({ email, password }) => login(email, password),
    });
}
