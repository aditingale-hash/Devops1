import { useState } from "react";
import { WorkflowRun } from "@/types/dashboard";
import StatusBadge from "./StatusBadge";
import { ChevronDown, ChevronRight, GitBranch, Clock, User } from "lucide-react";

interface WorkflowRunCardProps {
  run: WorkflowRun;
  hasAnalysis?: boolean;
  onViewAnalysis?: () => void;
}

const WorkflowRunCard = ({ run, hasAnalysis, onViewAnalysis }: WorkflowRunCardProps) => {
  const [expanded, setExpanded] = useState(false);

  const formatDuration = (s: number) => {
    if (s === 0) return "Running...";
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
  };

  const formatTime = (ts: string) => {
    const d = new Date(ts);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + " " +
      d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  };

  // Map GitHub status to our status type
  const getStatusDisplay = () => {
    if (run.status === "in_progress") return "in_progress";
    if (run.conclusion === "success") return "success";
    if (run.conclusion === "failure") return "failure";
    if (run.status === "completed") return run.conclusion === "failure" ? "failure" : "success";
    return "in_progress";
  };

  return (
    <div className="rounded-lg border border-border bg-card transition-all duration-200 hover:border-primary/20">
      <div
        className="flex cursor-pointer items-center gap-3 p-4"
        onClick={() => run.logs && setExpanded(!expanded)}
      >
        {run.logs ? (
          expanded ? <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
        ) : (
          <div className="h-4 w-4 shrink-0" />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-foreground">{run.name}</span>
            <StatusBadge status={getStatusDisplay() as any} size="sm" />
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{run.commit_message}</p>
        </div>

        <div className="hidden sm:flex items-center gap-4 text-xs text-muted-foreground shrink-0">
          <span className="inline-flex items-center gap-1"><GitBranch className="h-3 w-3" />{run.branch}</span>
          <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{formatDuration(run.duration)}</span>
          <span className="inline-flex items-center gap-1"><User className="h-3 w-3" />{run.actor}</span>
          <span className="font-mono text-muted-foreground/60">{run.commit_sha}</span>
        </div>

        <span className="text-xs text-muted-foreground shrink-0 hidden md:block">{formatTime(run.created_at)}</span>
      </div>

      {expanded && run.logs && (
        <div className="border-t border-border px-4 pb-4 pt-3 animate-slide-in">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Build Logs</span>
            {hasAnalysis && (
              <button
                onClick={(e) => { e.stopPropagation(); onViewAnalysis?.(); }}
                className="text-xs font-medium text-primary hover:text-primary/80 transition-colors"
              >
                View AI Analysis →
              </button>
            )}
          </div>
          <pre className="rounded-md bg-background p-3 text-xs text-muted-foreground font-mono overflow-x-auto leading-relaxed whitespace-pre-wrap">
            {run.logs}
          </pre>
        </div>
      )}
    </div>
  );
};

export default WorkflowRunCard;
