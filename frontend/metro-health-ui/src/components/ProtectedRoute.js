import { jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
export function ProtectedRoute({ allowedRoles, children }) {
    const { isAuthenticated, role, isLoading } = useAuth();
    const location = useLocation();
    if (isLoading) {
        return _jsx("div", { children: "Loading secure workspace\u2026" });
    }
    if (!isAuthenticated) {
        return _jsx(Navigate, { to: "/login", replace: true, state: { from: location } });
    }
    if (role && !allowedRoles.includes(role)) {
        return _jsx(Navigate, { to: "/", replace: true });
    }
    return _jsx(_Fragment, { children: children });
}
