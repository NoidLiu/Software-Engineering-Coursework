import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
export default function LoginPage() {
    const { login, isAuthenticated, role, isLoading } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const redirectAfterLogin = () => {
        if (role === "patient")
            return "/";
        if (role === "nurse")
            return "/nurse";
        if (role === "clinician")
            return "/clinical";
        return "/";
    };
    useEffect(() => {
        if (isAuthenticated && role) {
            const from = location.state?.from;
            navigate(from?.pathname ?? redirectAfterLogin(), { replace: true });
        }
    }, [isAuthenticated, role, navigate, location.state]);
    const handleSubmit = async (event) => {
        event.preventDefault();
        setIsSubmitting(true);
        setError(null);
        try {
            await login(username, password);
        }
        catch (err) {
            setError("Unable to sign in. Verify credentials or try again.");
            console.error(err);
        }
        finally {
            setIsSubmitting(false);
        }
    };
    return (_jsx("div", { style: { display: "grid", placeItems: "center", minHeight: "70vh" }, children: _jsxs("form", { className: "card", style: { width: "100%", maxWidth: "420px", display: "grid", gap: "1rem" }, onSubmit: handleSubmit, children: [_jsxs("header", { children: [_jsx("h2", { style: { margin: 0 }, children: "Metro Health Secure Login" }), _jsx("p", { style: { margin: "0.5rem 0 0", color: "#60708b" }, children: "Use the role-based credentials shared for Assignment 4." })] }), _jsxs("label", { style: { display: "grid", gap: "0.35rem" }, children: [_jsx("span", { children: "Username" }), _jsx("input", { value: username, onChange: (event) => setUsername(event.target.value), required: true, placeholder: "patient.alvarez", style: inputStyle })] }), _jsxs("label", { style: { display: "grid", gap: "0.35rem" }, children: [_jsx("span", { children: "Password" }), _jsx("input", { type: "password", value: password, onChange: (event) => setPassword(event.target.value), required: true, placeholder: "Your secure password", style: inputStyle })] }), error && _jsx("div", { className: "pill danger", children: error }), _jsx("button", { type: "submit", disabled: isSubmitting || isLoading, style: {
                        padding: "0.75rem",
                        borderRadius: "12px",
                        background: "#1F5AFF",
                        color: "#fff",
                        border: "none",
                        fontWeight: 600,
                        cursor: "pointer"
                    }, children: isSubmitting ? "Verifying..." : "Sign in" })] }) }));
}
const inputStyle = {
    padding: "0.75rem",
    borderRadius: "12px",
    border: "1px solid #cbd5f5",
    fontSize: "1rem"
};
