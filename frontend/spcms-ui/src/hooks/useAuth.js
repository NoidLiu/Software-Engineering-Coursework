import { useMemo } from "react";
import { useAuthContext } from "../context/AuthContext";
export function useAuth() {
    const context = useAuthContext();
    return useMemo(() => ({
        user: context.user,
        role: context.user?.role ?? null,
        displayName: context.user?.displayName ?? "",
        isAuthenticated: context.isAuthenticated,
        isLoading: context.isLoading,
        login: context.login,
        logout: context.logout
    }), [context]);
}
