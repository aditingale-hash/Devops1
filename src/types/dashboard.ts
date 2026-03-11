export interface WorkflowRun {
  id: number;
  name: string;
  branch: string;
  status: "success" | "failure" | "in_progress";
  conclusion: "success" | "failure" | null;
  duration: number;
  created_at: string;
  updated_at: string;
  commit_message: string;
  commit_sha: string;
  actor: string;
  logs?: string;
}

export interface DeploymentEvent {
  id: number;
  environment: "production" | "staging";
  status: "success" | "failed" | "in_progress";
  version: string;
  timestamp: string;
  actor: string;
}

export interface HealthSummary {
  totalRuns: number;
  successRate: number;
  failedRuns: number;
  avgBuildDuration: number;
}

export interface AIAnalysis {
  runId: number;
  summary: string;
  rootCause: string;
  suggestedFixes: string[];
  issueType: "dependency_issue" | "lint_issue" | "test_failure" | "docker_build_failure" | "deployment_issue";
}
