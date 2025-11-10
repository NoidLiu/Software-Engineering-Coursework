interface MetricCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    accent?: "primary" | "warning" | "success" | "danger";
}
export declare function MetricCard({ title, value, subtitle, accent }: MetricCardProps): import("react/jsx-runtime").JSX.Element;
export {};
