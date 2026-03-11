# AI DevOps Insights - Setup & Testing Guide

## What the App Does

**AI DevOps Insights** is a modern dashboard that analyzes your GitHub CI/CD pipelines with AI:

- 📊 **Real Pipeline Data**: Fetches actual workflow runs from GitHub Actions
- 🤖 **AI-Powered Analysis**: Uses OpenAI to analyze failures and suggest fixes
- 📈 **Metrics Dashboard**: Shows success rates, deployment status, and health
- ⚡ **Instant Insights**: Smart categorization of issues (dependency, docker, test failures, etc.)

## Architecture

```
┌─────────────────────────────────────────────────┐
│   Frontend (React + Vite)                       │
│   - Dashboard with real-time data              │
│   - AI Analysis Panel                          │
│   - Charts & Metrics                           │
└──────────────────┬──────────────────────────────┘
                   │ HTTP Requests
                   ▼
┌─────────────────────────────────────────────────┐
│   Backend (Node.js + Express)                   │
│   - GitHub API Integration                     │
│   - OpenAI API Integration                     │
│   - Data Processing & Caching                  │
└──────────────────┬──────────────────────────────┘
                   │
        ┌──────────┴──────────┐
        ▼                     ▼
   GitHub API            OpenAI API
   (Workflows)           (Analysis)
```

## Quick Start (5 minutes)

### 1. Install Dependencies

```bash
npm install
```

### 2. Create `.env` file

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

### 3. Add API Keys

Edit `.env` and add your tokens:

```env
GITHUB_TOKEN=your_github_token_here
OPENAI_API_KEY=your_openai_key_here
VITE_API_URL=http://localhost:3001
```

### 4. Install Additional Dependencies

```bash
npm install express cors dotenv tsx @types/express concurrently
```

### 5. Start Full Stack

```bash
npm run dev:full
```

This starts:
- Frontend at: **http://localhost:5173**
- Backend at: **http://localhost:3001**

## Getting API Keys

### GitHub Token

1. Go to [GitHub Settings > Developer settings > Personal access tokens](https://github.com/settings/tokens)
2. Click "Generate new token (classic)"
3. Name it: `ai-devops-insights`
4. Select scopes:
   - ✅ `repo` (full control of repositories)
   - ✅ `actions` (access to actions)
5. Click "Generate token"
6. Copy the token and paste in `.env`

### OpenAI API Key

1. Go to [OpenAI Platform API Keys](https://platform.openai.com/api-keys)
2. Click "Create new secret key"
3. Copy the key and paste in `.env`
4. **Note**: This will incur costs (~$0.01-0.05 per repository analysis)

## Testing the App

### Test 1: With Mock Data (No API Keys)

If you don't have API keys yet, the app will use mock data:

```bash
npm run dev:full
```

- Frontend: http://localhost:5173
- Try searching for any GitHub repo URL
- You'll see realistic mock pipeline data

### Test 2: With Real GitHub Data (No AI Analysis)

```bash
# In .env, set GITHUB_TOKEN but leave OPENAI_API_KEY empty
GITHUB_TOKEN=your_token_here
OPENAI_API_KEY=

npm run dev:full
```

- Fetches **real** workflow runs from the repository
- Shows actual pipeline metrics and failures
- No AI analysis (uses fallback explanations)

### Test 3: Full Stack (With AI Analysis)

```bash
# In .env, set both tokens
GITHUB_TOKEN=your_token_here
OPENAI_API_KEY=your_key_here

npm run dev:full
```

- Fetches real workflow data
- Uses AI to analyze failures
- Get smart suggestions for fixes

## Example Test Repositories

Try these popular repos to see the app in action:

1. **https://github.com/facebook/react**
   - Large project, many workflows
   - Good for testing metrics

2. **https://github.com/vitejs/vite**
   - Smaller, organized pipeline
   - Fast results

3. **https://github.com/vercel/next.js**
   - Complex builds, many failure patterns
   - Great for AI analysis

## Troubleshooting

### "Cannot find module 'express'"

```bash
npm install express cors dotenv tsx @types/express concurrently
```

### "GITHUB_TOKEN is not set"

The backend will still work with mock data. To get real data:

1. Create GitHub token: [GitHub Settings](https://github.com/settings/tokens)
2. Add to `.env`: `GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx`

### "Failed to fetch from OpenAI"

- Make sure `OPENAI_API_KEY` is set in `.env`
- Check your OpenAI account has balance
- API key should start with `sk-`

### Backend not connecting

Check if:
- Backend is running: `http://localhost:3001/health` should return `{"status":"ok"}`
- `VITE_API_URL` in `.env` matches backend URL
- Port 3001 is not already in use

### "Port 3001 already in use"

Change the port in `.env`:

```env
PORT=3002
VITE_API_URL=http://localhost:3002
```

## Development Scripts

```bash
# Frontend only
npm run dev

# Backend only
npm run server

# Full stack (recommended)
npm run dev:full

# Build production
npm run build

# Run tests
npm run test

# Lint code
npm run lint
```

## Project Structure

```
├── src/
│   ├── components/          # React UI components
│   ├── pages/              # Page components (Dashboard, Landing)
│   ├── services/api.ts     # Backend API client
│   ├── data/mockData.ts    # Fallback mock data
│   └── types/dashboard.ts  # TypeScript interfaces
├── server.ts               # Express backend
├── .env.example           # Environment variables template
├── package.json           # Dependencies
└── vite.config.ts         # Vite configuration
```

## API Endpoints

### POST /api/analyze

Analyzes a GitHub repository:

```bash
curl -X POST http://localhost:3001/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"repoUrl":"https://github.com/facebook/react"}'
```

**Response:**
```json
{
  "runs": [...],           // Recent workflow runs
  "analyses": [...],       // AI analysis for failures
  "healthSummary": {...},  // Pipeline metrics
  "mockDeployments": [...]  // Deployment events
}
```

### GET /health

Check if backend is running:

```bash
curl http://localhost:3001/health
```

## Performance Tips

1. **First Load is Slow**
   - Backend fetches logs from GitHub (may take 10-30s)
   - AI analysis queries OpenAI (additional 5-15s)
   - Subsequent loads are cached in browser

2. **Optimize Costs**
   - Each AI analysis costs ~$0.02-0.05
   - The backend limits to 2 failures per request
   - Consider caching responses

3. **Large Repositories**
   - GitHub API might rate limit (60 req/hour unauthenticated)
   - Use a GitHub token to get 5000 req/hour

## Next Steps

- [ ] Add authentication (GitHub OAuth)
- [ ] Cache analysis results in database
- [ ] Support multiple repositories
- [ ] Export reports as PDF
- [ ] Deploy to cloud (Vercel, Heroku)
- [ ] Add more LLM providers (Claude, Gemini)

## Support

- **GitHub Issues**: Check for known issues
- **Logs**: Check browser console (F12) and backend terminal
- **Environment**: Make sure Node.js 18+ is installed

---

**Happy analyzing! 🚀**
