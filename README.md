# Lovable-Style Builder

A small full-stack prototype exploring the core loop behind AI-assisted application builders: a user describes a change, an LLM processes the request, and the application exposes project state and a live preview back to the client.

> **Status:** Prototype / assignment implementation.

## Architecture

```text
React Client
    │
    │ project state + user messages
    ▼
Express Server
    ├── Message history
    ├── Project file discovery
    ├── LLM integration
    └── Project snapshot
    │
    ▼
React Project Workspace
    │
    └── Preview URL
```

The repository is split into three workspaces:

```text
client/   → React/Vite application UI
project/  → generated/project workspace
server/   → Express API + LLM integration
```

## Core Flow

1. The client sends a natural-language request to `POST /api/messages`.
2. The server forwards the request to the LLM integration.
3. The server records the conversation in memory.
4. Project files are enumerated to construct a fresh project snapshot.
5. The client receives the assistant response, file state, message history, and preview URL.

The current implementation establishes the orchestration boundary; it does not yet provide a production-grade agent that safely edits, validates, tests, and rolls back project files.

## API

### Health

```http
GET /api/health
```

### Project snapshot

```http
GET /api/project
```

Returns the current project summary, discovered files, message history, and preview URL.

### User request

```http
POST /api/messages
Content-Type: application/json

{"message":"Add a login page"}
```

## Tech Stack

- React 19
- Vite 6
- TypeScript
- Express
- Zod
- Google Gemini / AI SDK integrations
- Node.js

## Engineering Focus

The interesting part of this project is the **state synchronization problem** between an AI agent, a mutable project workspace, and a browser preview. A production implementation would need transactional file changes, structured tool calls, validation/build feedback, concurrency control, persistent conversation state, and safe rollback.

## Development

```bash
npm install
npm run dev
```

Or run individual workspaces:

```bash
npm run dev:client
npm run dev:project
npm run dev:server
```

Configure the required LLM environment variables before starting the server.

## Disclaimer

Educational prototype. It is not intended to be a production code-generation platform.
