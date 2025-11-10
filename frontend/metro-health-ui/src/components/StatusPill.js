import { jsx as _jsx } from "react/jsx-runtime";
const statusClassMap = {
    open: "warning",
    acknowledged: "primary",
    escalated: "danger",
    resolved: "success",
    closed: "success",
    new: "warning",
    "in_review": "warning"
};
export function StatusPill({ value }) {
    const normalized = value.toLowerCase();
    const variant = statusClassMap[normalized] ?? "primary";
    return (_jsx("span", { className: `pill ${variant}`, style: { textTransform: "capitalize" }, children: normalized.replace(/_/g, " ") }));
}
