import { AIAnalysis } from "@/types/dashboard";
import { Brain, AlertTriangle, Lightbulb, Tag } from "lucide-react";

interface AIAnalysisPanelProps {
  analysis: AIAnalysis;
}

const issueTypeLabels: Record<string, { label: string; color: string }> = {
  dependency_issue: { label: "Dependency Issue", color: "bg-warning/10 text-warning border-warning/20" },
  lint_issue: { label: "Lint Issue", color: "bg-accent/10 text-accent border-accent/20" },
  test_failure: { label: "Test Failure", color: "bg-destructive/10 text-destructive border-destructive/20" },
  docker_build_failure: { label: "Docker Build Failure", color: "bg-destructive/10 text-destructive border-destructive/20" },
  deployment_issue: { label: "Deployment Issue", color: "bg-warning/10 text-warning border-warning/20" },
};

const AIAnalysisPanel = ({ analysis }: AIAnalysisPanelProps) => {
  const issueType = issueTypeLabels[analysis.issueType] ?? { label: analysis.issueType, color: "bg-muted text-muted-foreground" };

  return (
    <div className="rounded-lg border border-primary/15 bg-card p-5 space-y-4 border-glow animate-slide-in">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">AI Analysis</h3>
        </div>
        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${issueType.color}`}>
          <Tag className="h-3 w-3" />
          {issueType.label}
        </span>
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <AlertTriangle className="h-3.5 w-3.5 text-warning" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Summary</span>
          </div>
          <p className="text-sm text-foreground/90 leading-relaxed">{analysis.summary}</p>
        </div>

        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <AlertTriangle className="h-3.5 w-3.5 text-destructive" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Root Cause</span>
          </div>
          <p className="text-sm text-foreground/90 leading-relaxed">{analysis.rootCause}</p>
        </div>

        <div>
          <div className="flex items-center gap-1.5 mb-1.5">
            <Lightbulb className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Suggested Fixes</span>
          </div>
          <ul className="space-y-1.5">
            {analysis.suggestedFixes.map((fix, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-foreground/90">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                {fix}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AIAnalysisPanel;
