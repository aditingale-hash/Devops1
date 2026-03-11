import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import AdmZip from "adm-zip";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from .env file
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();

// Enhanced CORS configuration
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3001", "http://127.0.0.1:5173", "http://127.0.0.1:3001"],
  credentials: true,
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json());

function parseIntEnv(name: string, fallback: number, min: number, max?: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) return fallback;
  let value = Math.max(min, parsed);
  if (typeof max === "number") value = Math.min(max, value);
  return value;
}

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GROQ_API_KEY = process.env.OPENAI_API_KEY || process.env.GROQ_API_KEY; // Support both names
const GROQ_KEY_SOURCE = process.env.OPENAI_API_KEY ? "OPENAI_API_KEY" : process.env.GROQ_API_KEY ? "GROQ_API_KEY" : "none";
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
const RUN_LOOKBACK_DAYS = parseIntEnv("RUN_LOOKBACK_DAYS", 1, 0, 365);
const MAX_RUNS = parseIntEnv("MAX_RUNS", 500, 1, 2000);
const MAX_FAILED_ANALYSES = parseIntEnv("MAX_FAILED_ANALYSES", 5, 1, 1000);

  console.log("=".repeat(60));
  console.log("🚀 Server starting (Using Groq API - FREE & FAST!)...");
  console.log(`GITHUB_TOKEN: ${GITHUB_TOKEN ? "✅ SET" : "❌ NOT SET (unauthenticated requests)"}`);
  console.log(`GROQ_API_KEY: ${GROQ_API_KEY ? `✅ SET (${GROQ_KEY_SOURCE})` : "❌ NOT SET (skipping AI analysis)"}`);
  console.log(`GROQ_MODEL: ${GROQ_MODEL}`);
  console.log(`RUN_LOOKBACK_DAYS: ${RUN_LOOKBACK_DAYS}`);
  console.log(`MAX_RUNS: ${MAX_RUNS}`);
  console.log(`MAX_FAILED_ANALYSES: ${MAX_FAILED_ANALYSES}`);

interface WorkflowRun {
  id: number;
  name: string;
  branch: string;
  status: string;
  conclusion: string | null;
  duration: number;
  created_at: string;
  updated_at: string;
  commit_message: string;
  commit_sha: string;
  actor: string;
  logs?: string;
}

interface AIAnalysis {
  runId: number;
  summary: string;
  rootCause: string;
  suggestedFixes: string[];
  issueType: string;
}

// Parse repository URL to get owner and repo
function parseRepoUrl(url: string): { owner: string; repo: string } | null {
  const match = url.match(/github\.com\/([^/]+)\/([^/]+)(\.git)?$/);
  if (match) {
    return { owner: match[1], repo: match[2] };
  }
  return null;
}

function safeParseJson(content: string): Record<string, any> | null {
  try {
    return JSON.parse(content);
  } catch {
    // Try to strip code fences or surrounding text
    const cleaned = content.replace(/```json|```/g, "").trim();
    try {
      return JSON.parse(cleaned);
    } catch {
      const start = cleaned.indexOf("{");
      const end = cleaned.lastIndexOf("}");
      if (start !== -1 && end !== -1 && end > start) {
        try {
          return JSON.parse(cleaned.slice(start, end + 1));
        } catch {
          return null;
        }
      }
      return null;
    }
  }
}

function extractLogsFromZip(buffer: Buffer): string | null {
  try {
    const zip = new AdmZip(buffer);
    const entries = zip.getEntries().filter(entry => !entry.isDirectory);
    if (entries.length === 0) return null;

    const logEntries = entries.filter(entry => {
      const name = entry.entryName.toLowerCase();
      return name.endsWith(".txt") || name.endsWith(".log");
    });
    const candidates = logEntries.length > 0 ? logEntries : entries;

    let combined = "";
    for (const entry of candidates) {
      const content = entry.getData().toString("utf-8");
      if (!content.trim()) continue;
      combined += (combined ? "\n" : "") + content;
      if (combined.length > 12000) break;
    }

    return combined.trim() ? combined : null;
  } catch (error) {
    console.warn("Could not unzip logs:", error);
    return null;
  }
}

async function fetchRunLogs(
  owner: string,
  repo: string,
  run: any,
  headers: Record<string, string>
): Promise<string> {
  const attempt = typeof run.run_attempt === "number" ? run.run_attempt : 1;
  const logUrls = [
    `https://api.github.com/repos/${owner}/${repo}/actions/runs/${run.id}/attempts/${attempt}/logs`,
    `https://api.github.com/repos/${owner}/${repo}/actions/runs/${run.id}/logs`,
  ];

  for (const url of logUrls) {
    const res = await fetch(url, { headers, redirect: "follow" });
    if (!res.ok) {
      const errorText = await res.text().catch(() => "");
      console.warn(`Logs fetch failed for run #${run.id}: ${res.status} ${res.statusText}`);
      if (errorText) {
        console.warn(`Logs fetch error body: ${errorText.slice(0, 200)}`);
      }
      continue;
    }

    const buffer = Buffer.from(await res.arrayBuffer());
    const extracted = extractLogsFromZip(buffer);
    if (extracted) return extracted;
  }

  return "";
}

// Fetch workflow runs from GitHub
async function fetchWorkflowRuns(owner: string, repo: string): Promise<WorkflowRun[]> {
  try {
    console.log(`Fetching from GitHub API: ${owner}/${repo}`);
    const headers: Record<string, string> = {
      "X-GitHub-Api-Version": "2022-11-28",
      Accept: "application/vnd.github+json",
      "User-Agent": "ai-devops-insights",
    };

    if (GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
    } else {
      console.log("GITHUB_TOKEN not set, using unauthenticated GitHub API requests");
    }

    const runs: WorkflowRun[] = [];
    const perPage = Math.min(100, MAX_RUNS);
    const cutoff =
      RUN_LOOKBACK_DAYS > 0 ? Date.now() - RUN_LOOKBACK_DAYS * 24 * 60 * 60 * 1000 : null;
    let page = 1;
    let stop = false;

    while (!stop && runs.length < MAX_RUNS) {
      const response = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/actions/runs?per_page=${perPage}&page=${page}`,
        {
          headers,
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`GitHub API error (${response.status}):`, errorText);
        throw new Error(`GitHub API error (${response.status})`);
      }

      const data = await response.json();
      const pageRuns = data.workflow_runs || [];

      if (pageRuns.length === 0) break;

      for (const run of pageRuns) {
        const createdAtMs = new Date(run.created_at).getTime();
        if (cutoff && createdAtMs < cutoff) {
          stop = true;
          break;
        }

        let logs = "";
        const status =
          run.status === "completed"
            ? run.conclusion === "success"
              ? "success"
              : "failure"
            : "in_progress";

        // Fetch logs for failed runs
        if (run.conclusion === "failure") {
          try {
            logs = await fetchRunLogs(owner, repo, run, headers);
            if (logs) {
              logs = logs.split("\n").slice(0, 60).join("\n"); // First 60 lines
            }
          } catch (e) {
            console.warn("Could not fetch logs:", e);
          }
        }

        runs.push({
          id: run.id,
          name: run.name,
          branch: run.head_branch || "unknown",
          status,
          conclusion: run.conclusion,
          duration: Math.floor((new Date(run.updated_at).getTime() - new Date(run.created_at).getTime()) / 1000),
          created_at: run.created_at,
          updated_at: run.updated_at,
          commit_message: run.head_commit?.message || "No commit message",
          commit_sha: run.head_sha ? run.head_sha.slice(0, 7) : "unknown",
          actor: run.actor?.login || "unknown",
          logs: logs || undefined,
        });

        if (runs.length >= MAX_RUNS) {
          stop = true;
          break;
        }
      }

      if (pageRuns.length < perPage) break;
      page += 1;
    }

    return runs;
  } catch (error) {
    console.error("Error fetching workflow runs:", error);
    throw error;
  }
}

// Analyze failed run with AI using Groq
async function analyzeFailureWithAI(run: WorkflowRun): Promise<AIAnalysis | null> {
  if (!GROQ_API_KEY) {
    console.log("⏭️  Skipping AI analysis - GROQ_API_KEY not set");
    return null;
  }

  if (!run.logs) {
    console.log(`⏭️  Skipping AI analysis for run #${run.id} - No logs available`);
    return null;
  }

  console.log(`🤖 Analyzing failure for run #${run.id} with Groq API...`);

  try {
    console.log("📤 Sending request to Groq API...");
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          {
            role: "system",
            content: `You are a DevOps expert analyzing CI/CD failures. Analyze the provided logs and provide:
1. A summary of what went wrong
2. The root cause
3. 2-3 specific suggested fixes
4. The issue type (dependency_issue, lint_issue, test_failure, docker_build_failure, deployment_issue)

Respond in JSON format: {"summary": "...", "rootCause": "...", "suggestedFixes": [...], "issueType": "..."}`,
          },
          {
            role: "user",
            content: `Analyze these CI/CD logs:\n\n${run.logs}`,
          },
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Groq API error (${response.status}):`, errorText);
      return null;
    }

    console.log("✅ Groq API response received");
    const data = await response.json();
    const content = data.choices[0].message.content;
    const analysis = safeParseJson(content);
    if (!analysis) {
      console.error("Groq response was not valid JSON:", content);
      return null;
    }

    console.log(`✅ Analysis complete for run #${run.id}`);
    return {
      runId: run.id,
      summary: analysis.summary,
      rootCause: analysis.rootCause,
      suggestedFixes: analysis.suggestedFixes || [],
      issueType: analysis.issueType || "test_failure",
    };
  } catch (error) {
    console.error(`❌ Error analyzing with Groq:`, error instanceof Error ? error.message : error);
    return null;
  }
}

// API Routes
app.post("/api/analyze", async (req, res) => {
  const { repoUrl } = req.body;

  console.log("\n" + "=".repeat(60));
  console.log(`Analyzing repository: ${repoUrl}`);
  console.log("=".repeat(60));

  if (!repoUrl) {
    return res.status(400).json({ error: "Repository URL required" });
  }

  const parsed = parseRepoUrl(repoUrl);
  if (!parsed) {
    return res.status(400).json({ error: "Invalid GitHub repository URL" });
  }

  const { owner, repo } = parsed;

  try {
    console.log(`Fetching workflow runs for: ${owner}/${repo}`);
    const runs = await fetchWorkflowRuns(owner, repo);
    console.log(`Found ${runs.length} workflow runs`);

    const failedRuns = runs.filter(r => r.conclusion === "failure");
    console.log(`Found ${failedRuns.length} failed runs`);

    // Get AI analysis for failed runs
    const analyses: AIAnalysis[] = [];
    const runsToAnalyze =
      MAX_FAILED_ANALYSES > 0 ? failedRuns.slice(0, MAX_FAILED_ANALYSES) : failedRuns;
    console.log(
      `Starting AI analysis for ${runsToAnalyze.length} failed runs${
        MAX_FAILED_ANALYSES > 0 ? ` (max ${MAX_FAILED_ANALYSES})` : ""
      }...`
    );

    for (const run of runsToAnalyze) {
      const analysis = await analyzeFailureWithAI(run);
      if (analysis) {
        analyses.push(analysis);
      }
    }

    const totalRuns = runs.length;
    const failedCount = failedRuns.length;
    const healthSummary = {
      totalRuns,
      successRate: totalRuns > 0 ? Math.round(((totalRuns - failedCount) / totalRuns) * 100) : 0,
      failedRuns: failedCount,
      avgBuildDuration: totalRuns > 0 ? Math.round(runs.reduce((sum, r) => sum + r.duration, 0) / totalRuns) : 0,
    };

    console.log(`Analysis complete: ${analyses.length} runs analyzed with AI`);
    console.log(`Health Summary: ${healthSummary.totalRuns} runs, ${healthSummary.successRate}% success rate`);
    console.log("=".repeat(60) + "\n");

    res.json({
      runs,
      analyses,
      healthSummary,
      deployments: [],
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Analyze error:", message);
    res.status(502).json({ error: message });
  }
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
