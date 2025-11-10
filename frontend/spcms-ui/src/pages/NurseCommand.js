import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from "react";
import apiClient from "../api/client";
import { MetricCard } from "../components/MetricCard";
import { StatusPill } from "../components/StatusPill";
const statusFilters = ["open", "acknowledged", "escalated"];
export default function NurseCommand() {
    const [calls, setCalls] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const fetchCalls = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await apiClient.get("/nurse-calls", { params: { statuses: statusFilters } });
            setCalls(response.data);
        }
        finally {
            setIsLoading(false);
        }
    }, []);
    useEffect(() => {
        fetchCalls();
        const id = setInterval(fetchCalls, 10000);
        return () => clearInterval(id);
    }, [fetchCalls]);
    const acknowledge = async (id) => {
        await apiClient.post(`/nurse-calls/${id}/acknowledge`);
        await fetchCalls();
    };
    const resolve = async (id) => {
        const note = window.prompt("Resolution note (optional)") ?? "";
        await apiClient.post(`/nurse-calls/${id}/resolve`, { resolution_note: note });
        await fetchCalls();
    };
    const escalate = async (id) => {
        const target = window.prompt("Escalate to (role/unit)") ?? "";
        if (!target)
            return;
        await apiClient.post(`/nurse-calls/${id}/escalate`, { target });
        await fetchCalls();
    };
    const activeCount = calls.filter((call) => call.status !== "resolved").length;
    const emergentCount = calls.filter((call) => call.priority === "emergent").length;
    return (_jsxs("div", { className: "grid", style: { gap: "2rem" }, children: [_jsxs("section", { className: "grid", style: { gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }, children: [_jsx(MetricCard, { title: "Active Requests", value: activeCount, subtitle: "Calls requiring response", accent: activeCount > 0 ? "warning" : "success" }), _jsx(MetricCard, { title: "Emergent Alerts", value: emergentCount, subtitle: "Immediate attention required", accent: "danger" }), _jsx(MetricCard, { title: "Refresh cadence", value: "10 seconds", subtitle: "Auto-refresh interval for monitoring" })] }), _jsxs("section", { className: "card", style: { display: "grid", gap: "1rem" }, children: [_jsxs("header", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [_jsxs("div", { children: [_jsx("h2", { style: { margin: 0 }, children: "Priority Queue" }), _jsx("p", { style: { margin: "0.35rem 0 0", color: "#5f6c83" }, children: "Track bedside requests, acknowledge promptly, and escalate as needed." })] }), _jsx("button", { onClick: fetchCalls, style: refreshButton, disabled: isLoading, children: isLoading ? "Refreshing..." : "Refresh" })] }), _jsx("div", { className: "grid", style: { gap: "0.75rem" }, children: calls.length === 0 ? (_jsx("p", { children: "No active calls. Great job keeping the floor calm!" })) : (calls.map((call) => (_jsxs("article", { style: {
                                border: "1px solid #d6def0",
                                borderRadius: "16px",
                                padding: "1rem",
                                background: "#fdfdff",
                                display: "grid",
                                gap: "0.65rem"
                            }, children: [_jsxs("header", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [_jsxs("div", { children: [_jsxs("strong", { children: ["Call #", call.id, " \u00B7 ", call.patient_name ?? "Unassigned patient"] }), _jsx("div", { style: { color: "#64748b", fontSize: "0.85rem" }, children: new Date(call.created_at).toLocaleString() })] }), _jsxs("div", { style: { display: "flex", gap: "0.5rem", alignItems: "center" }, children: [_jsx(StatusPill, { value: call.status }), _jsx("span", { className: `pill ${call.priority === "emergent" ? "danger" : "warning"}`, children: call.priority.toUpperCase() })] })] }), _jsx("p", { style: { margin: 0, color: "#475569" }, children: call.message }), _jsxs("footer", { style: { display: "flex", gap: "0.75rem" }, children: [_jsx("button", { style: actionButton, onClick: () => acknowledge(call.id), children: "Acknowledge" }), _jsx("button", { style: { ...actionButton, background: "#059669" }, onClick: () => resolve(call.id), children: "Resolve" }), _jsx("button", { style: { ...actionButton, background: "#b91c1c" }, onClick: () => escalate(call.id), children: "Escalate" })] })] }, call.id)))) })] })] }));
}
const actionButton = {
    border: "none",
    borderRadius: "12px",
    padding: "0.6rem 1rem",
    background: "#1F5AFF",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer"
};
const refreshButton = {
    ...actionButton,
    background: "#0f172a"
};
