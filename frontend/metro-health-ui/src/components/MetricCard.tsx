interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  accent?: "primary" | "warning" | "success" | "danger";
}

const accentColors: Record<string, string> = {
  primary: "#1F5AFF",
  warning: "#FFB020",
  success: "#10B981",
  danger: "#DC2626"
};

export function MetricCard({ title, value, subtitle, accent = "primary" }: MetricCardProps) {
  return (
    <div
      className="card"
      style={{
        borderTop: `4px solid ${accentColors[accent] ?? accentColors.primary}`,
        display: "flex",
        flexDirection: "column",
        gap: "0.35rem"
      }}
    >
      <span style={{ fontSize: "0.9rem", color: "#64748b" }}>{title}</span>
      <strong style={{ fontSize: "1.6rem", color: "#0f172a" }}>{value}</strong>
      {subtitle && <span style={{ fontSize: "0.85rem", color: "#475569" }}>{subtitle}</span>}
    </div>
  );
}
