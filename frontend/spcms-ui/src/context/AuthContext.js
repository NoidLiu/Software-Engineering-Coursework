import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import apiClient, { setAuthToken, setUnauthorizedHandler } from "../api/client";
const AuthContext = createContext(undefined);
const STORAGE_KEY = "metro-health-auth";
const persistAuth = (payload) => {
    if (!payload) {
        localStorage.removeItem(STORAGE_KEY);
        return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
};
const readPersistedAuth = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw)
            return null;
        return JSON.parse(raw);
    }
    catch {
        return null;
    }
};
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const bootstrap = useCallback(async () => {
        const persisted = readPersistedAuth();
        if (!persisted) {
            setIsLoading(false);
            return;
        }
        try {
            setAuthToken(persisted.token);
            const response = await apiClient.get("/auth/me");
            setUser({
                id: response.data.id,
                role: response.data.role,
                displayName: response.data.display_name ?? response.data.displayName ?? response.data.username
            });
        }
        catch {
            persistAuth(null);
            setAuthToken(null);
            setUser(null);
        }
        finally {
            setIsLoading(false);
        }
    }, []);
    useEffect(() => {
        bootstrap();
        setUnauthorizedHandler(() => {
            persistAuth(null);
            setAuthToken(null);
            setUser(null);
        });
        return () => setUnauthorizedHandler(null);
    }, [bootstrap]);
    const login = useCallback(async (username, password) => {
        setIsLoading(true);
        try {
            const tokenResponse = await apiClient.post("/auth/login", { username, password });
            const token = tokenResponse.data.access_token;
            setAuthToken(token);
            const meResponse = await apiClient.get("/auth/me");
            const nextUser = {
                id: meResponse.data.id,
                role: meResponse.data.role,
                displayName: meResponse.data.display_name ?? meResponse.data.displayName ?? meResponse.data.username
            };
            setUser(nextUser);
            persistAuth({ token, user: nextUser });
        }
        finally {
            setIsLoading(false);
        }
    }, []);
    const logout = useCallback(() => {
        persistAuth(null);
        setAuthToken(null);
        setUser(null);
    }, []);
    const value = useMemo(() => ({
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        logout
    }), [user, isLoading, login, logout]);
    return _jsx(AuthContext.Provider, { value: value, children: children });
}
export function useAuthContext() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuthContext must be used within AuthProvider");
    }
    return context;
}
