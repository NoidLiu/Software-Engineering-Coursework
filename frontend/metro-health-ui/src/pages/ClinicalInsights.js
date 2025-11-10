import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from "react";
import apiClient from "../api/client";
import { MetricCard } from "../components/MetricCard";
import { StatusPill } from "../components/StatusPill";
export default function ClinicalInsights() {
    const [feedbackItems, setFeedbackItems] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const fetchFeedback = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await apiClient.get("/feedback", { params: { statuses: ["new", "in_review"] } });
            setFeedbackItems(response.data);
        }
        finally {
            setIsLoading(false);
        }
    }, []);
    useEffect(() => {
        fetchFeedback();
    }, [fetchFeedback]);
    const closeFeedback = async (id) => {
        await apiClient.post(`/feedback/${id}/review`, { status: "closed" });
        await fetchFeedback();
    };
    const escalateFeedback = async (id) => {
        await apiClient.post(`/feedback/${id}/review`, { status: "in_review" });
        await fetchFeedback();
    };
    const sentimentAverage = feedbackItems.length === 0
        ? "Neutral"
        : (feedbackItems.reduce((sum, item) => sum + item.sentiment_score, 0) / feedbackItems.length).toFixed(2);
    return (_jsxs("div", { className: "grid", style: { gap: "2rem" }, children: [_jsxs("section", { className: "grid", style: { gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }, children: [_jsx(MetricCard, { title: "Items awaiting review", value: feedbackItems.length, subtitle: "Patient feedback requiring attention", accent: feedbackItems.length > 0 ? "warning" : "success" }), _jsx(MetricCard, { title: "Sentiment trend", value: sentimentAverage, subtitle: "Calculated from AI scoring" }), _jsx(MetricCard, { title: "Refresh", value: "Manual", subtitle: "Use the refresh button to sync instantly" })] }), _jsxs("section", { className: "card", style: { display: "grid", gap: "1rem" }, children: [_jsxs("header", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [_jsxs("div", { children: [_jsx("h2", { style: { margin: 0 }, children: "Voice of the Patient" }), _jsx("p", { style: { margin: "0.35rem 0 0", color: "#5f6c83" }, children: "Sentiment scores highlight positive or at-risk experiences that require clinician outreach." })] }), _jsx("button", { onClick: fetchFeedback, style: refreshButton, disabled: isLoading, children: isLoading ? "Refreshing…" : "Refresh" })] }), feedbackItems.length === 0 ? (_jsx("p", { children: "All caught up! No patient feedback requires review." })) : (_jsx("div", { className: "grid", style: { gap: "0.75rem" }, children: feedbackItems.map((feedback) => (_jsxs("article", { style: {
                                border: "1px solid #d6def0",
                                borderRadius: "16px",
                                padding: "1rem",
                                background: "#fff"
                            }, children: [_jsxs("header", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [_jsxs("div", { children: [_jsxs("strong", { children: ["Feedback #", feedback.id] }), _jsx("div", { style: { color: "#64748b", fontSize: "0.85rem" }, children: new Date(feedback.created_at).toLocaleString() })] }), _jsxs("div", { style: { display: "flex", alignItems: "center", gap: "0.5rem" }, children: [_jsx(StatusPill, { value: feedback.status }), _jsxs("span", { className: "pill", style: { background: "#e0f2fe", color: "#0369a1" }, children: ["Rating ", feedback.rating, "/5"] }), _jsxs("span", { className: "pill", style: {
                                                        background: feedback.sentiment_score >= 0 ? "#dcfce7" : "#fee2e2",
                                                        color: feedback.sentiment_score >= 0 ? "#047857" : "#b91c1c"
                                                    }, children: ["Sentiment ", feedback.sentiment_score.toFixed(2)] })] })] }), _jsx("p", { style: { color: "#334155" }, children: feedback.comment }), _jsxs("footer", { style: { display: "flex", gap: "0.75rem" }, children: [_jsx("button", { style: actionButton, onClick: () => closeFeedback(feedback.id), children: "Resolve" }), _jsx("button", { style: { ...actionButton, background: "#F97316" }, onClick: () => escalateFeedback(feedback.id), children: "Keep In Review" })] })] }, feedback.id))) }))] })] }));
}
const actionButton = {
    border: "none",
    borderRadius: "12px",
    padding: "0.6rem 1rem",
    background: "#0f172a",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer"
};
const refreshButton = {
    ...actionButton,
    background: "#1F5AFF"
};
