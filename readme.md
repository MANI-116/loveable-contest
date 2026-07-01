# Lovable-Style Project Builder

An AI-powered React project editor — describe UI changes in natural language and an LLM (GPT-4o) autonomously reads and modifies your React app's source files. The result is visible instantly in a live preview.

## Architecture

Three concurrent dev servers:

```
Server (Express, :8787)  ←──  Client (Vite, :5173)  ←──  User Browser
                                  │
                                  └── proxies /api → :8787

Project (Vite, :5174)  ←──  Loaded in iframe on Client
     ↑
     └── Files modified by Server via LLM tool calls
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Editor UI | React 19, TypeScript, Vite 6 |
| Backend | Express 4, TypeScript |
| LLM | GPT-4o via Vercel AI SDK (`@ai-sdk/openai`) |
| Target Project | React 19, TypeScript, Vite 6 |

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment

Copy `.env.example` to `.env` and add your API key:

```bash
cp .env.example .env
```

Edit `.env` with your key:

```
GEMINI_API_KEY="your_gemini_api_key_here"
GEMINI_MODEL=gemini-3.5-flash
PORT=8787
PROJECT_PREVIEW_URL=http://localhost:5174
```

> Note: Despite the `GEMINI_` naming, the SDK calls OpenAI's GPT-4o.

### 3. Start all servers

```bash
npm run dev
```

This starts:
- **Client** at http://localhost:5173
- **Server** at http://localhost:8787
- **Target Project** at http://localhost:5174

### 4. Use it

Open http://localhost:5173, type a prompt like "Add a pricing section with three tiers", and watch the AI edit the project live.

## Resetting the Project

The AI edits files in the `project/` directory. To revert all changes back to the original template:

```bash
node scripts/reset-project.mjs
```

## Project Structure

```
├── client/               # Editor UI — React + Vite
│   └── src/
│       ├── App.tsx        # Main editor (three-panel layout)
│       ├── main.tsx
│       └── styles.css
├── server/                # Express backend
│   └── src/
│       ├── index.ts       # API routes (health, project, messages)
│       ├── gemini.ts      # LLM integration + tool definitions
│       ├── projectFiles.ts # File operations on project/
│       ├── tools.ts
│       └── types.ts
├── project/               # Target React app (AI edits these files)
│   └── src/
│       ├── App.tsx
│       ├── main.tsx
│       └── styles.css
├── project-template/      # Clean slate — copied over project/ to reset
├── scripts/
│   └── reset-project.mjs  # Resets project/ to template
└── .env.example
```

## API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/health` | GET | Health check |
| `/api/project` | GET | Get current project snapshot (files, history) |
| `/api/messages` | POST | Send a prompt to the AI (`{ message: string }`) |

## How It Works

1. You type a prompt in the editor UI
2. The server sends it to GPT-4o with file tools attached
3. The LLM decides which files to read/write and calls the tools
4. The server applies the changes to the `project/` directory
5. The iframe preview auto-refreshes to show the updated app
