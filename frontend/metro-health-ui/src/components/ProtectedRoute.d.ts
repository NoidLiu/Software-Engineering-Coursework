interface ProtectedRouteProps {
    allowedRoles: Array<"patient" | "nurse" | "clinician" | "admin">;
    children: React.ReactNode;
}
export declare function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps): import("react/jsx-runtime").JSX.Element;
export {};
