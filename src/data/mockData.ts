import { WorkflowRun, DeploymentEvent, HealthSummary, AIAnalysis } from "@/types/dashboard";

export const mockWorkflowRuns: WorkflowRun[] = [
  {
    id: 1,
    name: "CI/CD Pipeline",
    branch: "main",
    status: "success",
    conclusion: "success",
    duration: 142,
    created_at: "2026-03-11T08:30:00Z",
    updated_at: "2026-03-11T08:32:22Z",
    commit_message: "feat: add user dashboard analytics",
    commit_sha: "a3f8c21",
    actor: "alex-dev",
  },
  {
    id: 2,
    name: "CI/CD Pipeline",
    branch: "feature/auth",
    status: "failure",
    conclusion: "failure",
    duration: 87,
    created_at: "2026-03-11T07:15:00Z",
    updated_at: "2026-03-11T07:16:27Z",
    commit_message: "fix: resolve auth token refresh logic",
    commit_sha: "b7e2d45",
    actor: "sarah-eng",
    logs: `Run npm test
> jest --coverage

FAIL src/auth/tokenRefresh.test.ts
  ● Token Refresh Suite › should refresh expired tokens

    TypeError: Cannot read properties of undefined (reading 'expiresAt')

      at refreshToken (src/auth/tokenRefresh.ts:24:18)
      at Object.<anonymous> (src/auth/tokenRefresh.test.ts:15:5)

Test Suites: 1 failed, 12 passed, 13 total
Tests:       1 failed, 45 passed, 46 total`,
  },
  {
    id: 3,
    name: "Deploy to Staging",
    branch: "main",
    status: "success",
    conclusion: "success",
    duration: 203,
    created_at: "2026-03-10T22:00:00Z",
    updated_at: "2026-03-10T22:03:23Z",
    commit_message: "chore: update dependencies",
    commit_sha: "c9d1f88",
    actor: "alex-dev",
  },
  {
    id: 4,
    name: "CI/CD Pipeline",
    branch: "fix/docker-config",
    status: "failure",
    conclusion: "failure",
    duration: 55,
    created_at: "2026-03-10T18:45:00Z",
    updated_at: "2026-03-10T18:45:55Z",
    commit_message: "fix: update Dockerfile base image",
    commit_sha: "d4a6e92",
    actor: "mike-ops",
    logs: `Step 3/8 : RUN npm ci --production
 ---> Running in 4f8a2b1c3d5e
npm ERR! code ERESOLVE
npm ERR! ERESOLVE unable to resolve dependency tree
npm ERR! Found: react@18.3.1
npm ERR! Could not resolve dependency:
npm ERR! peer react@"^17.0.0" from legacy-component@2.1.0

ERROR: process "/bin/sh -c npm ci --production" did not complete successfully: exit code: 1`,
  },
  {
    id: 5,
    name: "Lint & Format",
    branch: "main",
    status: "success",
    conclusion: "success",
    duration: 34,
    created_at: "2026-03-10T16:20:00Z",
    updated_at: "2026-03-10T16:20:34Z",
    commit_message: "style: enforce consistent formatting",
    commit_sha: "e5b7f03",
    actor: "sarah-eng",
  },
  {
    id: 6,
    name: "CI/CD Pipeline",
    branch: "main",
    status: "in_progress",
    conclusion: null,
    duration: 0,
    created_at: "2026-03-11T09:00:00Z",
    updated_at: "2026-03-11T09:00:00Z",
    commit_message: "feat: integrate payment gateway",
    commit_sha: "f6c8a14",
    actor: "alex-dev",
  },
  {
    id: 7,
    name: "Deploy to Production",
    branch: "main",
    status: "success",
    conclusion: "success",
    duration: 310,
    created_at: "2026-03-10T14:00:00Z",
    updated_at: "2026-03-10T14:05:10Z",
    commit_message: "release: v2.4.0",
    commit_sha: "17d9b25",
    actor: "alex-dev",
  },
  {
    id: 8,
    name: "CI/CD Pipeline",
    branch: "feature/notifications",
    status: "failure",
    conclusion: "failure",
    duration: 62,
    created_at: "2026-03-10T11:30:00Z",
    updated_at: "2026-03-10T11:31:02Z",
    commit_message: "feat: add push notification support",
    commit_sha: "28e0c36",
    actor: "mike-ops",
    logs: `ESLint found problems:
/src/notifications/push.ts
  12:5  error  'sendNotification' is defined but never used  @typescript-eslint/no-unused-vars
  24:10 error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
  31:1  error  Missing return type on function  @typescript-eslint/explicit-function-return-type

✖ 3 problems (3 errors, 0 warnings)`,
  },
];

export const mockDeployments: DeploymentEvent[] = [
  { id: 1, environment: "production", status: "success", version: "v2.4.0", timestamp: "2026-03-10T14:05:10Z", actor: "alex-dev" },
  { id: 2, environment: "staging", status: "success", version: "v2.4.1-rc.1", timestamp: "2026-03-10T22:03:23Z", actor: "alex-dev" },
  { id: 3, environment: "staging", status: "failed", version: "v2.3.9-rc.2", timestamp: "2026-03-09T19:15:00Z", actor: "sarah-eng" },
  { id: 4, environment: "production", status: "success", version: "v2.3.0", timestamp: "2026-03-08T10:30:00Z", actor: "mike-ops" },
  { id: 5, environment: "staging", status: "success", version: "v2.3.1-rc.1", timestamp: "2026-03-07T16:45:00Z", actor: "alex-dev" },
];

export const mockHealthSummary: HealthSummary = {
  totalRuns: 48,
  successRate: 81.3,
  failedRuns: 9,
  avgBuildDuration: 124,
};

export const mockAIAnalyses: AIAnalysis[] = [
  {
    runId: 2,
    summary: "A unit test failed due to an undefined property access when attempting to read 'expiresAt' from the token object.",
    rootCause: "The token refresh function does not handle the case where the token object is undefined or missing the 'expiresAt' field. This likely occurs when the token has already been invalidated.",
    suggestedFixes: [
      "Add null/undefined check before accessing token.expiresAt",
      "Implement a default fallback for missing token properties",
      "Update the test to mock the token object correctly",
    ],
    issueType: "test_failure",
  },
  {
    runId: 4,
    summary: "Docker build failed during npm ci due to a peer dependency conflict between react@18.3.1 and legacy-component@2.1.0 which requires react@^17.0.0.",
    rootCause: "The legacy-component package has a strict peer dependency on React 17, which conflicts with the project's React 18 installation. npm ci enforces strict dependency resolution.",
    suggestedFixes: [
      "Update legacy-component to a version that supports React 18",
      "Use --legacy-peer-deps flag in the Dockerfile npm ci command",
      "Replace legacy-component with a React 18 compatible alternative",
    ],
    issueType: "dependency_issue",
  },
  {
    runId: 8,
    summary: "ESLint found 3 TypeScript errors in the push notification module: unused variable, explicit any usage, and missing return type.",
    rootCause: "The notification module was added without following the project's strict TypeScript/ESLint configuration. The 'sendNotification' function is defined but not exported or used.",
    suggestedFixes: [
      "Export or remove the unused 'sendNotification' function",
      "Replace 'any' types with proper TypeScript interfaces",
      "Add explicit return types to all exported functions",
    ],
    issueType: "lint_issue",
  },
];
