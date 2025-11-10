import { useCallback, useEffect, useState } from "react";

import apiClient from "../api/client";
import { MetricCard } from "../components/MetricCard";
import { StatusPill } from "../components/StatusPill";

interface NurseCall {
  id: number;
  patient_name?: string;
  priority: string;
  status: string;
  created_at: string;
  message: string;
}

const statusFilters = ["open", "acknowledged", "escalated"];

export default function NurseCommand() {
  const [calls, setCalls] = useState<NurseCall[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchCalls = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.get("/nurse-calls", { params: { statuses: statusFilters } });
      setCalls(response.data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCalls();
    const id = setInterval(fetchCalls, 10000);
    return () => clearInterval(id);
  }, [fetchCalls]);

  const acknowledge = async (id: number) => {
    await apiClient.post(`/nurse-calls/${id}/acknowledge`);
    await fetchCalls();
  };

  const resolve = async (id: number) => {
    const note = window.prompt("Resolution note (optional)") ?? "";
    await apiClient.post(`/nurse-calls/${id}/resolve`, { resolution_note: note });
    await fetchCalls();
  };

  const escalate = async (id: number) => {
    const target = window.prompt("Escalate to (role/unit)") ?? "";
    if (!target) return;
    await apiClient.post(`/nurse-calls/${id}/escalate`, { target });
    await fetchCalls();
  };

  const activeCount = calls.filter((call) => call.status !== "resolved").length;
  const emergentCount = calls.filter((call) => call.priority === "emergent").length;

  return (
    <div className="grid" style={{ gap: "2rem" }}>
      <section className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
        <MetricCard
          title="Active Requests"
          value={activeCount}
          subtitle="Calls requiring response"
          accent={activeCount > 0 ? "warning" : "success"}
        />
        <MetricCard
          title="Emergent Alerts"
          value={emergentCount}
          subtitle="Immediate attention required"
          accent="danger"
        />
        <MetricCard
          title="Refresh cadence"
          value="10 seconds"
          subtitle="Auto-refresh interval for monitoring"
        />
      </section>

      <section className="card" style={{ display: "grid", gap: "1rem" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={{ margin: 0 }}>Priority Queue</h2>
            <p style={{ margin: "0.35rem 0 0", color: "#5f6c83" }}>
              Track bedside requests, acknowledge promptly, and escalate as needed.
            </p>
          </div>
          <button onClick={fetchCalls} style={refreshButton} disabled={isLoading}>
            {isLoading ? "Refreshing..." : "Refresh"}
          </button>
        </header>

        <div className="grid" style={{ gap: "0.75rem" }}>
          {calls.length === 0 ? (
            <p>No active calls. Great job keeping the floor calm!</p>
          ) : (
            calls.map((call) => (
              <article
                key={call.id}
                style={{
                  border: "1px solid #d6def0",
                  borderRadius: "16px",
                  padding: "1rem",
                  background: "#fdfdff",
                  display: "grid",
                  gap: "0.65rem"
                }}
              >
                <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <strong>
                      Call #{call.id} · {call.patient_name ?? "Unassigned patient"}
                    </strong>
                    <div style={{ color: "#64748b", fontSize: "0.85rem" }}>
                      {new Date(call.created_at).toLocaleString()}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <StatusPill value={call.status} />
                    <span className={`pill ${call.priority === "emergent" ? "danger" : "warning"}`}>
                      {call.priority.toUpperCase()}
                    </span>
                  </div>
                </header>
                <p style={{ margin: 0, color: "#475569" }}>{call.message}</p>
                <footer style={{ display: "flex", gap: "0.75rem" }}>
                  <button style={actionButton} onClick={() => acknowledge(call.id)}>
                    Acknowledge
                  </button>
                  <button style={{ ...actionButton, background: "#059669" }} onClick={() => resolve(call.id)}>
                    Resolve
                  </button>
                  <button style={{ ...actionButton, background: "#b91c1c" }} onClick={() => escalate(call.id)}>
                    Escalate
                  </button>
                </footer>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

const actionButton: React.CSSProperties = {
  border: "none",
  borderRadius: "12px",
  padding: "0.6rem 1rem",
  background: "#1F5AFF",
  color: "#fff",
  fontWeight: 600,
  cursor: "pointer"
};

const refreshButton: React.CSSProperties = {
  ...actionButton,
  background: "#0f172a"
};
