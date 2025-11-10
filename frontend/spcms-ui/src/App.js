import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useAuth } from "./hooks/useAuth";
import ClinicalInsights from "./pages/ClinicalInsights";
import LoginPage from "./pages/LoginPage";
import NotFound from "./pages/NotFound";
import NurseCommand from "./pages/NurseCommand";
import PatientPortal from "./pages/PatientPortal";
import ProfilePage from "./pages/ProfilePage";
function LandingRedirect() {
    const { role } = useAuth();
    if (role === "nurse")
        return _jsx(Navigate, { to: "/nurse", replace: true });
    if (role === "clinician")
        return _jsx(Navigate, { to: "/clinical", replace: true });
    return _jsx(Navigate, { to: "/", replace: true });
}
export default function App() {
    return (_jsxs(Routes, { children: [_jsx(Route, { path: "/login", element: _jsx(LoginPage, {}) }), _jsxs(Route, { element: _jsx(Layout, {}), children: [_jsx(Route, { index: true, element: _jsx(ProtectedRoute, { allowedRoles: ["patient", "admin"], children: _jsx(PatientPortal, {}) }) }), _jsx(Route, { path: "/nurse", element: _jsx(ProtectedRoute, { allowedRoles: ["nurse", "admin"], children: _jsx(NurseCommand, {}) }) }), _jsx(Route, { path: "/clinical", element: _jsx(ProtectedRoute, { allowedRoles: ["clinician", "admin"], children: _jsx(ClinicalInsights, {}) }) }), _jsx(Route, { path: "/profile", element: _jsx(ProtectedRoute, { allowedRoles: ["patient", "nurse", "clinician", "admin"], children: _jsx(ProfilePage, {}) }) }), _jsx(Route, { path: "/home", element: _jsx(LandingRedirect, {}) })] }), _jsx(Route, { path: "*", element: _jsx(NotFound, {}) })] }));
}
