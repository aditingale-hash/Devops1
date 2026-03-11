import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, Activity, CheckCircle2, XCircle, Clock, Timer, AlertCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import HealthCard from "@/components/HealthCard";
import WorkflowRunCard from "@/components/WorkflowRunCard";
import PipelineCharts from "@/components/PipelineCharts";
import AIAnalysisPanel from "@/components/AIAnalysisPanel";
import { analyzeRepository } from "@/services/api";
import { WorkflowRun, HealthSummary, AIAnalysis } from "@/types/dashboard";

const Dashboard = () => {
  const [repoUrl, setRepoUrl] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [runs, setRuns] = useState<WorkflowRun[]>([]);
  const [analyses, setAnalyses] = useState<AIAnalysis[]>([]);
  const [healthSummary, setHealthSummary] = useState<HealthSummary | null>(null);

  useEffect(() => {
    // Load initial data
    handleSearch();
  }, []);

  const handleSearch = async () => {
    if (!repoUrl.trim()) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await analyzeRepository(repoUrl);
      setRuns(data.runs);
      setAnalyses(data.analyses);
      setHealthSummary(data.healthSummary);
      setLoaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch data");
      setLoaded(false);
    } finally {
      setLoading(false);
    }
  };

  const failedRuns = runs.filter(r => r.status === "failure" || r.conclusion === "failure");
  const failedRunsToShow = failedRuns.slice(0, 5);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-20 pb-16">
        {/* Search */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground mb-4">Pipeline Dashboard</h1>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={repoUrl}
                onChange={e => setRepoUrl(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSearch()}
                placeholder="Enter GitHub repository URL..."
                className="w-full rounded-lg border border-border bg-card py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/40 focus:outline-none focus:ring-1 focus:ring-primary/20 transition-colors"
              />
            </div>
            <button
              onClick={handleSearch}
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:shadow-lg hover:shadow-primary/20"
            >
              Analyze
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-destructive/20 bg-destructive/10 p-4 flex gap-3">
            <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-destructive">Error</h3>
              <p className="text-sm text-destructive/80">{error}</p>
            </div>
          </div>
        )}

        {loaded && healthSummary && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            {/* Health Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <HealthCard
                title="Total Runs"
                value={healthSummary.totalRuns}
                subtitle="Last 24 hours"
                icon={<Activity className="h-5 w-5" />}
                accentColor="accent"
              />
              <HealthCard
                title="Success Rate"
                value={`${healthSummary.successRate}%`}
                subtitle="Last 24 hours"
                icon={<CheckCircle2 className="h-5 w-5" />}
                accentColor="primary"
              />
              <HealthCard
                title="Failed Runs"
                value={healthSummary.failedRuns}
                subtitle={`${healthSummary.failedRuns} failed in last 24 hours`}
                icon={<XCircle className="h-5 w-5" />}
                accentColor="destructive"
              />
              <HealthCard
                title="Avg Duration"
                value={`${Math.floor(healthSummary.avgBuildDuration / 60)}m ${healthSummary.avgBuildDuration % 60}s`}
                subtitle="Last 24 hours"
                icon={<Timer className="h-5 w-5" />}
                accentColor="warning"
              />
            </div>

            {/* Charts */}
            {runs.length > 0 && (
              <div className="mb-6">
                <PipelineCharts runs={runs} />
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 mb-6">
              {/* Workflow Runs */}
              <div className="space-y-3">
                <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  Failed Workflow Runs (Last 24 Hours, Latest 5)
                </h2>
                {failedRunsToShow.length > 0 ? (
                  <div className="space-y-6">
                    {failedRunsToShow.map(run => {
                      const analysis = analyses.find(a => a.runId === run.id);
                      return (
                        <div key={run.id} className="space-y-3">
                          <WorkflowRunCard run={run} />
                          {analysis ? (
                            <AIAnalysisPanel analysis={analysis} />
                          ) : (
                            <div className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
                              {run.logs
                                ? "AI analysis not available for this run yet."
                                : "No logs available for this run, so AI analysis was skipped."}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground py-4">No failed workflow runs in the last 24 hours</p>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {!loaded && !loading && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Enter a GitHub repository URL and click Analyze to start</p>
          </div>
        )}
        {loading && (
          <div className="flex items-center justify-center py-32">
            <div className="text-center space-y-3">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              <p className="text-sm text-muted-foreground">Fetching pipeline data...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
