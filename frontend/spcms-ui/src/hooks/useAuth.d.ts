export declare function useAuth(): {
    user: import("../context/AuthContext").AuthUser | null;
    role: ("patient" | "nurse" | "clinician" | "admin") | null;
    displayName: string;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (username: string, password: string) => Promise<void>;
    logout: () => void;
};
