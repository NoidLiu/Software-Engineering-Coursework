import { FormEvent, useEffect, useState } from "react";

import apiClient from "../api/client";

interface ProfileDocument {
  user_id: number;
  preferences: Record<string, unknown>;
  notification_channels: string[];
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileDocument | null>(null);
  const [quickActions, setQuickActions] = useState("");
  const [notificationChannels, setNotificationChannels] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const response = await apiClient.get("/profiles/me");
      setProfile(response.data);
      const actions = (response.data.preferences?.quick_actions ?? []) as string[];
      setQuickActions(actions.join(", "));
      setNotificationChannels(response.data.notification_channels.join(", "));
    })();
  }, []);

  const handleSubmit = async (event: FormEvent) => {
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
    } finally {
      setIsSaving(false);
    }
  };

  if (!profile) {
    return <p>Loading profile...</p>;
  }

  return (
    <form className="card" style={{ display: "grid", gap: "1rem", maxWidth: "640px" }} onSubmit={handleSubmit}>
      <header>
        <h2 style={{ margin: 0 }}>Personalization</h2>
        <p style={{ margin: "0.35rem 0 0", color: "#5f6c83" }}>
          Tailor how alerts, quick actions, and notifications behave across your Metro Health workspace.
        </p>
      </header>

      <label style={{ display: "grid", gap: "0.5rem" }}>
        <span>Quick actions (comma separated)</span>
        <input value={quickActions} onChange={(event) => setQuickActions(event.target.value)} style={inputStyle} />
      </label>

      <label style={{ display: "grid", gap: "0.5rem" }}>
        <span>Notification channels (comma separated)</span>
        <input
          value={notificationChannels}
          onChange={(event) => setNotificationChannels(event.target.value)}
          style={inputStyle}
        />
      </label>

      <button type="submit" style={primaryButton} disabled={isSaving}>
        {isSaving ? "Saving..." : "Save Preferences"}
      </button>
    </form>
  );
}

const inputStyle: React.CSSProperties = {
  padding: "0.75rem",
  borderRadius: "12px",
  border: "1px solid #d6def0",
  fontSize: "1rem"
};

const primaryButton: React.CSSProperties = {
  border: "none",
  borderRadius: "12px",
  padding: "0.75rem",
  background: "#1F5AFF",
  color: "#fff",
  fontWeight: 600,
  cursor: "pointer"
};
