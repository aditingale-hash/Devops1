import { WorkflowRun, HealthSummary, AIAnalysis, DeploymentEvent } from "@/types/dashboard";

export interface AnalysisResponse {
  runs: WorkflowRun[];
  analyses: AIAnalysis[];
  healthSummary: HealthSummary;
  deployments: DeploymentEvent[];
}

export async function analyzeRepository(repoUrl: string): Promise<AnalysisResponse> {
  try {
    // Use relative URL - vite proxy will forward to the backend
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ repoUrl }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API error: ${response.status} - ${error}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Failed to analyze repository:", error);
    throw error;
  }
}
