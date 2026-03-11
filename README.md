# AI DevOps Dashboard

A lightweight dashboard that pulls GitHub Actions runs, highlights recent failures, and uses Groq to explain why they failed and how to fix them.

**Features**
- Shows health metrics for the last 24 hours (total runs, success rate, failed runs, average duration)
- Lists only the latest 5 failed runs from the last 24 hours
- Downloads logs for failed runs and generates AI summaries and fixes
- Charts for status distribution and build durations

**Tech Stack**
- React + TypeScript + Vite
- Express (API server)
- Groq API for AI analysis

**Requirements**
- Node.js 18+ (22+ recommended)
- GitHub token with Actions read access
- Groq API key

**Setup**
1. Install dependencies:
   - `npm install`
2. Copy `.env.example` to `.env` and fill in values:
   - `GITHUB_TOKEN`
   - `OPENAI_API_KEY` or `GROQ_API_KEY`
   - `GROQ_MODEL` (default: `llama-3.3-70b-versatile`)
3. Start the API server:
   - `npm run server`
4. Start the frontend:
   - `npm run dev`

**Configuration**
- `RUN_LOOKBACK_DAYS`: time window for runs (default `1` = last 24 hours)
- `MAX_RUNS`: max workflow runs fetched (default `500`)
- `MAX_FAILED_ANALYSES`: max failed runs sent to Groq (default `5`)
- `PORT`: API port (default `3002`)

**Notes**
- GitHub logs are downloadable only for runs with accessible logs. If logs are missing, AI analysis will be skipped for that run.
- Groq rate limits apply. Reduce `MAX_FAILED_ANALYSES` or use a lighter model if you hit `429` errors.
