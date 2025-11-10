import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
const navLinkStyle = ({ isActive }) => ({
    padding: "0.75rem 1rem",
    borderRadius: "12px",
    fontWeight: 600,
    backgroundColor: isActive ? "#1F5AFF" : "transparent",
    color: isActive ? "#fff" : "#1a2c4a"
});
const roleNavItems = {
    patient: [
        { path: "/", label: "Patient Portal" },
        { path: "/profile", label: "My Profile" }
    ],
    nurse: [
        { path: "/nurse", label: "Nurse Command Center" },
        { path: "/profile", label: "My Profile" }
    ],
    clinician: [
        { path: "/clinical", label: "Clinical Insights" },
        { path: "/profile", label: "My Profile" }
    ],
    admin: [
        { path: "/nurse", label: "Nurse Center" },
        { path: "/clinical", label: "Clinical Hub" },
        { path: "/profile", label: "Directory" }
    ]
};
export default function Layout() {
    const { isAuthenticated, displayName, role, logout } = useAuth();
    const navigate = useNavigate();
    const items = role ? roleNavItems[role] ?? [] : [];
    const handleLogout = () => {
        logout();
        navigate("/login");
    };
    return (_jsxs("div", { style: { minHeight: "100vh", background: "#f4f6fb" }, children: [_jsxs("header", { style: {
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "1rem 2rem",
                    background: "#ffffff",
                    boxShadow: "0 2px 12px rgba(38, 51, 77, 0.1)"
                }, children: [_jsxs("div", { style: { display: "flex", flexDirection: "column" }, children: [_jsx("h1", { style: { margin: 0, fontSize: "1.35rem", color: "#1F5AFF" }, children: "Metro Health Command" }), _jsx("span", { style: { fontSize: "0.85rem", color: "#516173" }, children: "Delivering safe, real-time care coordination" })] }), isAuthenticated ? (_jsxs("div", { style: { display: "flex", alignItems: "center", gap: "1rem" }, children: [_jsxs("div", { className: "pill success", style: { backgroundColor: "#edf2ff", color: "#1F5AFF", fontWeight: 500 }, children: [displayName, " \u00B7 ", role?.toUpperCase()] }), _jsx("button", { onClick: handleLogout, style: {
                                    borderRadius: "999px",
                                    border: "none",
                                    background: "#1F5AFF",
                                    color: "#fff",
                                    padding: "0.5rem 1rem",
                                    cursor: "pointer"
                                }, children: "Sign out" })] })) : (_jsx(NavLink, { to: "/login", style: { fontWeight: 600, color: "#1F5AFF" }, children: "Sign in" }))] }), isAuthenticated && (_jsx("nav", { style: { display: "flex", gap: "0.75rem", padding: "1rem 2rem" }, children: items.map((item) => (_jsx(NavLink, { to: item.path, style: navLinkStyle, end: true, children: item.label }, item.path))) })), _jsx("main", { style: { padding: "2rem", maxWidth: "1200px", margin: "0 auto" }, children: _jsx(Outlet, {}) })] }));
}
