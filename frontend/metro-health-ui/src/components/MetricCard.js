import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const accentColors = {
    primary: "#1F5AFF",
    warning: "#FFB020",
    success: "#10B981",
    danger: "#DC2626"
};
export function MetricCard({ title, value, subtitle, accent = "primary" }) {
    return (_jsxs("div", { className: "card", style: {
            borderTop: `4px solid ${accentColors[accent] ?? accentColors.primary}`,
            display: "flex",
            flexDirection: "column",
            gap: "0.35rem"
        }, children: [_jsx("span", { style: { fontSize: "0.9rem", color: "#64748b" }, children: title }), _jsx("strong", { style: { fontSize: "1.6rem", color: "#0f172a" }, children: value }), subtitle && _jsx("span", { style: { fontSize: "0.85rem", color: "#475569" }, children: subtitle })] }));
}
