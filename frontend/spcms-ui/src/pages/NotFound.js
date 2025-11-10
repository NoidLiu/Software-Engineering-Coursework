import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from "react-router-dom";
export default function NotFound() {
    return (_jsxs("div", { style: { textAlign: "center", marginTop: "4rem" }, children: [_jsx("h1", { children: "We couldn't locate that workspace." }), _jsx("p", { style: { color: "#64748b" }, children: "Use the navigation above or head back to your landing page." }), _jsx(Link, { to: "/", style: { color: "#1F5AFF", fontWeight: 600 }, children: "Return home" })] }));
}
