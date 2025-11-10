interface StatusPillProps {
  value: string;
}

const statusClassMap: Record<string, string> = {
  open: "warning",
  acknowledged: "primary",
  escalated: "danger",
  resolved: "success",
  closed: "success",
  new: "warning",
  "in_review": "warning",
  requested: "warning",
  confirmed: "primary",
  completed: "success",
  canceled: "danger"
};

export function StatusPill({ value }: StatusPillProps) {
  const normalized = value.toLowerCase();
  const variant = statusClassMap[normalized] ?? "primary";
  return (
    <span className={`pill ${variant}`} style={{ textTransform: "capitalize" }}>
      {normalized.replace(/_/g, " ")}
    </span>
  );
}
