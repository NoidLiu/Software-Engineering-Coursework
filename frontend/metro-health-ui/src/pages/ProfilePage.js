import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import apiClient from "../api/client";
export default function ProfilePage() {
    const [profile, setProfile] = useState(null);
    const [quickActions, setQuickActions] = useState("");
    const [notificationChannels, setNotificationChannels] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    useEffect(() => {
        (async () => {
            const response = await apiClient.get("/profiles/me");
            setProfile(response.data);
            const actions = (response.data.preferences?.quick_actions ?? []);
            setQuickActions(actions.join(", "));
            setNotificationChannels(response.data.notification_channels.join(", "));
        })();
    }, []);
    const handleSubmit = async (event) => {
        event.preventDefault();
        setIsSaving(true);
        try {
            const payload = {
                preferences: {
                    ...profile?.preferences,
                    quick_actions: quickActions
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean)
                },
                notification_channels: notificationChannels
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean)
            };
            const response = await apiClient.put("/profiles/me", payload);
            setProfile(response.data);
        }
        finally {
            setIsSaving(false);
        }
    };
    if (!profile) {
        return _jsx("p", { children: "Loading profile\u2026" });
    }
    return (_jsxs("form", { className: "card", style: { display: "grid", gap: "1rem", maxWidth: "640px" }, onSubmit: handleSubmit, children: [_jsxs("header", { children: [_jsx("h2", { style: { margin: 0 }, children: "Personalization" }), _jsx("p", { style: { margin: "0.35rem 0 0", color: "#5f6c83" }, children: "Tailor how alerts, quick actions, and notifications behave across your Metro Health workspace." })] }), _jsxs("label", { style: { display: "grid", gap: "0.5rem" }, children: [_jsx("span", { children: "Quick actions (comma separated)" }), _jsx("input", { value: quickActions, onChange: (event) => setQuickActions(event.target.value), style: inputStyle })] }), _jsxs("label", { style: { display: "grid", gap: "0.5rem" }, children: [_jsx("span", { children: "Notification channels (comma separated)" }), _jsx("input", { value: notificationChannels, onChange: (event) => setNotificationChannels(event.target.value), style: inputStyle })] }), _jsx("button", { type: "submit", style: primaryButton, disabled: isSaving, children: isSaving ? "Saving…" : "Save Preferences" })] }));
}
const inputStyle = {
    padding: "0.75rem",
    borderRadius: "12px",
    border: "1px solid #d6def0",
    fontSize: "1rem"
};
const primaryButton = {
    border: "none",
    borderRadius: "12px",
    padding: "0.75rem",
    background: "#1F5AFF",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer"
};
