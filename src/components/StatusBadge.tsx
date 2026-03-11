import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

interface StatusBadgeProps {
  status: "success" | "failure" | "failed" | "in_progress" | "completed";
  size?: "sm" | "md";
}

const config = {
  success: { label: "Success", icon: CheckCircle2, className: "bg-success/10 text-success border-success/20" },
  failure: { label: "Failed", icon: XCircle, className: "bg-destructive/10 text-destructive border-destructive/20" },
  failed: { label: "Failed", icon: XCircle, className: "bg-destructive/10 text-destructive border-destructive/20" },
  in_progress: { label: "Running", icon: Loader2, className: "bg-accent/10 text-accent border-accent/20" },
  completed: { label: "Completed", icon: CheckCircle2, className: "bg-success/10 text-success border-success/20" },
};

const StatusBadge = ({ status, size = "md" }: StatusBadgeProps) => {
  const badgeConfig = config[status] || config.completed;
  const { label, icon: Icon, className } = badgeConfig;
  const sizeClasses = size === "sm" ? "text-xs px-2 py-0.5 gap-1" : "text-sm px-2.5 py-1 gap-1.5";

  return (
    <span className={`inline-flex items-center rounded-full border font-medium ${className} ${sizeClasses}`}>
      <Icon className={`${size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5"} ${status === "in_progress" ? "animate-spin" : ""}`} />
      {label}
    </span>
  );
};

export default StatusBadge;
