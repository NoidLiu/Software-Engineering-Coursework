import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useMemo, useState } from "react";
import apiClient from "../api/client";
import { MetricCard } from "../components/MetricCard";
import { StatusPill } from "../components/StatusPill";
import { useAuth } from "../hooks/useAuth";
export default function PatientPortal() {
    const { user } = useAuth();
    const [summary, setSummary] = useState(null);
    const [profile, setProfile] = useState(null);
    const [calls, setCalls] = useState([]);
    const [feedbackMessage, setFeedbackMessage] = useState("");
    const [feedbackRating, setFeedbackRating] = useState(5);
    const [callMessage, setCallMessage] = useState("");
    const [callPriority, setCallPriority] = useState("routine");
    const [callCategory, setCallCategory] = useState("other");
    const [isSubmittingCall, setIsSubmittingCall] = useState(false);
    const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
    const loadOverview = useCallback(async () => {
        const [patientResponse, profileResponse] = await Promise.all([
            apiClient.get("/patients/me"),
            apiClient.get("/profiles/me")
        ]);
        setSummary(patientResponse.data);
        setProfile(profileResponse.data);
    }, []);
    const loadCalls = useCallback(async () => {
        try {
            const response = await apiClient.get("/nurse-calls/mine");
            setCalls(response.data);
        }
        catch (error) {
            console.warn("Patient call history unavailable", error);
            setCalls([]);
        }
    }, []);
    useEffect(() => {
        loadOverview();
        loadCalls();
    }, [loadOverview, loadCalls]);
    const openCalls = useMemo(() => calls.filter((call) => call.status !== "resolved"), [calls]);
    const handleSubmitCall = async (event) => {
        event.preventDefault();
        if (!summary)
            return;
        setIsSubmittingCall(true);
        try {
            await apiClient.post("/nurse-calls", {
                patient_id: summary.id,
                priority: callPriority,
                category: callCategory,
                message: callMessage
            });
            setCallMessage("");
            await loadCalls();
        }
        finally {
            setIsSubmittingCall(false);
        }
    };
    const handleSubmitFeedback = async (event) => {
        event.preventDefault();
        if (!summary)
            return;
        setIsSubmittingFeedback(true);
        try {
            await apiClient.post("/feedback", {
                patient_id: summary.id,
                rating: feedbackRating,
                comment: feedbackMessage
            });
            setFeedbackMessage("");
        }
        finally {
            setIsSubmittingFeedback(false);
        }
    };
    if (!user) {
        return null;
    }
    return (_jsxs("div", { className: "grid", style: { gap: "2rem" }, children: [_jsxs("section", { className: "grid", style: { gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }, children: [_jsx(MetricCard, { title: "Care Team Channel", subtitle: `Alerts route to ${profile?.notification_channels?.join(", ") ?? "nurse station"}`, value: summary?.room_number ?? "Loading" }), _jsx(MetricCard, { title: "Current Call Queue", value: openCalls.length, subtitle: "Open or acknowledged requests in progress", accent: openCalls.length > 0 ? "warning" : "success" }), _jsx(MetricCard, { title: "Risk Level", value: summary?.risk_level ?? "—", subtitle: "Used to prioritize escalations", accent: "warning" })] }), _jsxs("section", { className: "card", style: { display: "grid", gap: "1.25rem" }, children: [_jsxs("header", { children: [_jsx("h2", { style: { margin: 0 }, children: "Request Nurse Support" }), _jsx("p", { style: { margin: "0.4rem 0 0", color: "#5f6c83" }, children: "Your request routes instantly to the nurse command center with real-time tracking." })] }), _jsxs("form", { className: "grid", style: { gap: "1rem" }, onSubmit: handleSubmitCall, children: [_jsxs("div", { style: { display: "grid", gap: "0.5rem" }, children: [_jsx("label", { children: "Reason for request" }), _jsxs("select", { value: callCategory, onChange: (event) => setCallCategory(event.target.value), style: selectStyle, children: [_jsx("option", { value: "assistance", children: "General assistance" }), _jsx("option", { value: "medication", children: "Medication" }), _jsx("option", { value: "pain", children: "Pain management" }), _jsx("option", { value: "safety", children: "Safety or fall risk" }), _jsx("option", { value: "other", children: "Other" })] })] }), _jsxs("div", { style: { display: "grid", gap: "0.5rem" }, children: [_jsx("label", { children: "Priority" }), _jsxs("select", { value: callPriority, onChange: (event) => setCallPriority(event.target.value), style: selectStyle, children: [_jsx("option", { value: "routine", children: "Routine" }), _jsx("option", { value: "urgent", children: "Urgent" }), _jsx("option", { value: "emergent", children: "Emergent" })] })] }), _jsxs("div", { style: { display: "grid", gap: "0.5rem" }, children: [_jsx("label", { children: "Details (visible to nursing staff)" }), _jsx("textarea", { value: callMessage, onChange: (event) => setCallMessage(event.target.value), required: true, rows: 3, style: textareaStyle, placeholder: "Describe what you need help with\u2026" })] }), _jsx("button", { type: "submit", disabled: isSubmittingCall, style: primaryButton, children: isSubmittingCall ? "Sending…" : "Alert Nurse" })] })] }), _jsxs("section", { className: "card", style: { display: "grid", gap: "1rem" }, children: [_jsxs("header", { children: [_jsx("h3", { style: { margin: 0 }, children: "Active Calls" }), _jsx("p", { style: { margin: "0.4rem 0 0", color: "#5f6c83" }, children: "Status updates refresh automatically; escalate to staff at any time via bedside device." })] }), calls.length === 0 ? (_jsx("p", { children: "No active requests. You\u2019re all caught up!" })) : (_jsx("div", { className: "grid", style: { gap: "0.75rem" }, children: calls.map((call) => (_jsxs("div", { style: {
                                border: "1px solid #d9e2f1",
                                borderRadius: "14px",
                                padding: "0.9rem 1rem",
                                display: "grid",
                                gap: "0.4rem",
                                background: "#f8fafc"
                            }, children: [_jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [_jsxs("strong", { children: ["Call #", call.id] }), _jsx(StatusPill, { value: call.status })] }), _jsx("span", { style: { fontSize: "0.9rem", color: "#475569" }, children: call.message }), _jsxs("small", { style: { color: "#7b8797" }, children: [new Date(call.created_at).toLocaleString(), " \u00B7 Priority ", call.priority.toUpperCase()] })] }, call.id))) }))] }), _jsxs("section", { className: "card", style: { display: "grid", gap: "1rem" }, children: [_jsxs("header", { children: [_jsx("h3", { style: { margin: 0 }, children: "Share Feedback" }), _jsx("p", { style: { margin: "0.4rem 0 0", color: "#5f6c83" }, children: "Comments route to the clinician experience hub for rapid service recovery." })] }), _jsxs("form", { className: "grid", style: { gap: "1rem" }, onSubmit: handleSubmitFeedback, children: [_jsxs("label", { style: { display: "grid", gap: "0.5rem" }, children: [_jsx("span", { children: "Rating" }), _jsx("input", { type: "range", min: 1, max: 5, value: feedbackRating, onChange: (event) => setFeedbackRating(Number(event.target.value)) }), _jsxs("span", { style: { color: "#1F5AFF", fontWeight: 600 }, children: [feedbackRating, " / 5"] })] }), _jsxs("label", { style: { display: "grid", gap: "0.5rem" }, children: [_jsx("span", { children: "Comment" }), _jsx("textarea", { rows: 3, value: feedbackMessage, onChange: (event) => setFeedbackMessage(event.target.value), placeholder: "Tell us how the staff is supporting you\u2026", style: textareaStyle, required: true })] }), _jsx("button", { type: "submit", disabled: isSubmittingFeedback, style: secondaryButton, children: isSubmittingFeedback ? "Submitting…" : "Send Feedback" })] })] })] }));
}
const selectStyle = {
    borderRadius: "12px",
    padding: "0.65rem",
    border: "1px solid #d6def0",
    fontSize: "1rem"
};
const textareaStyle = {
    borderRadius: "12px",
    padding: "0.75rem",
    border: "1px solid #d6def0",
    fontSize: "1rem"
};
const primaryButton = {
    border: "none",
    borderRadius: "14px",
    background: "#1F5AFF",
    color: "#fff",
    padding: "0.85rem",
    fontSize: "1rem",
    fontWeight: 600,
    cursor: "pointer"
};
const secondaryButton = {
    ...primaryButton,
    background: "#0f172a"
};
