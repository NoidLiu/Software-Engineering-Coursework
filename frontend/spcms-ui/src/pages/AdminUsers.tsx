import { useCallback, useEffect, useMemo, useState } from "react";

import apiClient from "../api/client";

type Role = "patient" | "nurse" | "clinician" | "admin";

interface AdminUser {
  id: number;
  username: string;
  display_name: string;
  role: Role;
  is_active: boolean;
  last_login_at: string | null;
}

interface UserDraft {
  display_name: string;
  role: Role;
  is_active: boolean;
  password: string;
}

const roleOptions: Array<{ label: string; value: Role }> = [
  { label: "Patient", value: "patient" },
  { label: "Nurse", value: "nurse" },
  { label: "Clinician", value: "clinician" },
  { label: "Admin", value: "admin" }
];

export default function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [drafts, setDrafts] = useState<Record<number, UserDraft>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [pendingIds, setPendingIds] = useState<Set<number>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const buildDrafts = useCallback((records: AdminUser[]): Record<number, UserDraft> => {
    return records.reduce<Record<number, UserDraft>>((acc, user) => {
      acc[user.id] = {
        display_name: user.display_name,
        role: user.role,
        is_active: user.is_active,
        password: ""
      };
      return acc;
    }, {});
  }, []);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.get<AdminUser[]>("/users");
      setUsers(response.data);
      setDrafts(buildDrafts(response.data));
    } catch (err) {
      console.error(err);
      setError("Unable to load users. Try again.");
    } finally {
      setIsLoading(false);
    }
  }, [buildDrafts]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const isDirty = useCallback(
    (user: AdminUser) => {
      const draft = drafts[user.id];
      if (!draft) return false;
      return (
        draft.display_name !== user.display_name ||
        draft.role !== user.role ||
        draft.is_active !== user.is_active ||
        Boolean(draft.password)
      );
    },
    [drafts]
  );

  const togglePending = useCallback((userId: number, add: boolean) => {
    setPendingIds((prev) => {
      const next = new Set(prev);
      if (add) {
        next.add(userId);
      } else {
        next.delete(userId);
      }
      return next;
    });
  }, []);

  const handleDraftChange = useCallback(
    (userId: number, field: keyof UserDraft, value: string | boolean) => {
      setDrafts((prev) => ({
        ...prev,
        [userId]: {
          ...prev[userId],
          [field]: value
        }
      }));
    },
    []
  );

  const handleReset = useCallback(
    (user: AdminUser) => {
      setDrafts((prev) => ({
        ...prev,
        [user.id]: {
          display_name: user.display_name,
          role: user.role,
          is_active: user.is_active,
          password: ""
        }
      }));
    },
    []
  );

  const handleSave = useCallback(
    async (user: AdminUser) => {
      const draft = drafts[user.id];
      if (!draft) return;
      const payload: Record<string, unknown> = {};
      if (draft.display_name !== user.display_name) payload.display_name = draft.display_name;
      if (draft.role !== user.role) payload.role = draft.role;
      if (draft.is_active !== user.is_active) payload.is_active = draft.is_active;
      if (draft.password) payload.password = draft.password;
      if (Object.keys(payload).length === 0) return;

      togglePending(user.id, true);
      try {
        const response = await apiClient.patch<AdminUser>(`/users/${user.id}`, payload);
        const updated = response.data;
        setUsers((prev) => prev.map((record) => (record.id === updated.id ? updated : record)));
        handleReset(updated);
      } catch (err) {
        console.error(err);
        setError("Unable to update user.");
      } finally {
        togglePending(user.id, false);
      }
    },
    [drafts, handleReset, togglePending]
  );

  const activeCount = useMemo(() => users.filter((user) => user.is_active).length, [users]);

  return (
    <div className="grid" style={{ gap: "1.5rem" }}>
      <section className="card" style={{ display: "grid", gap: "0.5rem" }}>
        <h2 style={{ margin: 0 }}>User Directory</h2>
        <p style={{ margin: 0, color: "#5f6c83" }}>
          Manage credentials and access for every account in your Metro Health workspace.
        </p>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          <strong>Total users: {users.length}</strong>
          <span>Active accounts: {activeCount}</span>
          <button type="button" onClick={fetchUsers} style={refreshButton} disabled={isLoading}>
            {isLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
        {error && <div className="pill danger">{error}</div>}
      </section>

      {isLoading ? (
        <p>Loading users...</p>
      ) : (
        <div className="grid" style={{ gap: "1rem" }}>
          {users.map((user) => {
            const draft = drafts[user.id];
            const saving = pendingIds.has(user.id);
            return (
              <article key={user.id} className="card" style={{ display: "grid", gap: "0.75rem" }}>
                <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <strong>{user.display_name}</strong>
                    <div style={{ fontSize: "0.9rem", color: "#64748b" }}>@{user.username}</div>
                  </div>
                  <span className={`pill ${user.is_active ? "success" : "danger"}`}>
                    {user.is_active ? "Active" : "Suspended"}
                  </span>
                </header>

                <div style={gridRow}>
                  <label style={fieldLabel}>
                    <span>Display name</span>
                    <input
                      value={draft?.display_name ?? ""}
                      onChange={(event) => handleDraftChange(user.id, "display_name", event.target.value)}
                      style={inputStyle}
                    />
                  </label>

                  <label style={fieldLabel}>
                    <span>Role</span>
                    <select
                      value={draft?.role ?? user.role}
                      onChange={(event) => handleDraftChange(user.id, "role", event.target.value as Role)}
                      style={inputStyle}
                    >
                      {roleOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label style={{ ...fieldLabel, alignItems: "center" }}>
                    <span>Status</span>
                    <select
                      value={(draft?.is_active ?? user.is_active) ? "active" : "inactive"}
                      onChange={(event) => handleDraftChange(user.id, "is_active", event.target.value === "active")}
                      style={inputStyle}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Suspended</option>
                    </select>
                  </label>
                </div>

                <label style={fieldLabel}>
                  <span>Reset password</span>
                  <input
                    type="password"
                    value={draft?.password ?? ""}
                    onChange={(event) => handleDraftChange(user.id, "password", event.target.value)}
                    placeholder="Optional – set only when resetting"
                    style={inputStyle}
                  />
                </label>

                <small style={{ color: "#64748b" }}>
                  Last login: {user.last_login_at ? new Date(user.last_login_at).toLocaleString() : "Never"}
                </small>

                <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    style={secondaryButton}
                    onClick={() => handleReset(user)}
                    disabled={!draft || !isDirty(user) || saving}
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    style={primaryButton}
                    disabled={!draft || !isDirty(user) || saving}
                    onClick={() => handleSave(user)}
                  >
                    {saving ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: "0.6rem",
  borderRadius: "10px",
  border: "1px solid #cbd5f5",
  fontSize: "1rem"
};

const fieldLabel: React.CSSProperties = {
  display: "grid",
  gap: "0.35rem",
  fontSize: "0.95rem",
  color: "#4c5566"
};

const gridRow: React.CSSProperties = {
  display: "grid",
  gap: "0.75rem",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))"
};

const primaryButton: React.CSSProperties = {
  border: "none",
  borderRadius: "12px",
  padding: "0.65rem 1.2rem",
  background: "#1F5AFF",
  color: "#fff",
  fontWeight: 600,
  cursor: "pointer"
};

const secondaryButton: React.CSSProperties = {
  ...primaryButton,
  background: "#e2e8f0",
  color: "#0f172a"
};

const refreshButton: React.CSSProperties = {
  ...secondaryButton,
  padding: "0.5rem 1rem"
};
