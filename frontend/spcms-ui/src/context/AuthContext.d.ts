type Role = "patient" | "nurse" | "clinician" | "admin";
export interface AuthUser {
    id: number;
    role: Role;
    displayName: string;
}
interface AuthContextValue {
    user: AuthUser | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (username: string, password: string) => Promise<void>;
    logout: () => void;
}
export declare function AuthProvider({ children }: {
    children: React.ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export declare function useAuthContext(): AuthContextValue;
export {};
