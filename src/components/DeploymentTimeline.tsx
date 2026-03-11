import { DeploymentEvent } from "@/types/dashboard";
import StatusBadge from "./StatusBadge";
import { Rocket, Server } from "lucide-react";

interface DeploymentTimelineProps {
  deployments: DeploymentEvent[];
}

const DeploymentTimeline = ({ deployments }: DeploymentTimelineProps) => {
  const formatTime = (ts: string) => {
    const d = new Date(ts);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + " · " +
      d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="space-y-0">
      {deployments.map((dep, i) => (
        <div key={dep.id} className="relative flex gap-4 pb-6 last:pb-0">
          {i < deployments.length - 1 && (
            <div className="absolute left-[17px] top-10 h-[calc(100%-24px)] w-px bg-border" />
          )}
          <div className={`relative z-10 mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
            dep.status === "success" ? "border-success/30 bg-success/10" : "border-destructive/30 bg-destructive/10"
          }`}>
            {dep.environment === "production" ? (
              <Rocket className={`h-4 w-4 ${dep.status === "success" ? "text-success" : "text-destructive"}`} />
            ) : (
              <Server className={`h-4 w-4 ${dep.status === "success" ? "text-success" : "text-destructive"}`} />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-foreground">{dep.version}</span>
              <StatusBadge status={dep.status} size="sm" />
              <span className="rounded bg-secondary px-1.5 py-0.5 text-xs font-mono text-muted-foreground">
                {dep.environment}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {formatTime(dep.timestamp)} · by {dep.actor}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DeploymentTimeline;
