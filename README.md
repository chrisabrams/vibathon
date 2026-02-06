# Vibathon

A full-stack hackathon starter kit with 50+ example patterns, AI integrations, and everything you need to move at the speed of imagination.

## Features

- **50+ Working Examples** - AI chat, data tables, forms, charts, maps, social features, and more
- **AI Ready** - OpenRouter integration for chat, image generation, vision, and more
- **Database Ready** - Supabase integration with CRUD, realtime, auth, and storage
- **Type-Safe** - End-to-end TypeScript with tRPC and Zod
- **Modern Stack** - React 18, Vite, TanStack Router/Query, Tailwind CSS, shadcn/ui
- **AI Assistant Optimized** - Custom agents/prompts for planning and building

## Quick Start

```bash
# Clone the repository
git clone https://github.com/your-username/vibathon.git
cd vibathon

# Install dependencies
npm install

# Start development server
npm run dev

# Open in browser
open http://localhost:5173
```

## Tech Stack

| Category | Technology |
|----------|------------|
| **Frontend** | React 19, TypeScript, Vite |
| **Routing** | TanStack Router (file-based) |
| **Data Fetching** | TanStack Query, tRPC |
| **State** | Zustand |
| **Forms** | TanStack Form, Zod |
| **Styling** | Tailwind CSS, shadcn/ui |
| **Backend** | Hono, tRPC |
| **Database** | Supabase (PostgreSQL) |
| **AI** | OpenRouter (GPT-4, Claude, Gemini, Llama) |
| **Charts** | Recharts |
| **Maps** | React-Leaflet |

## Project Structure

```
vibathon/
├── src/
│   ├── client/                 # Frontend React app
│   │   ├── components/
│   │   │   ├── ui/             # shadcn/ui components
│   │   │   └── features/       # Feature components & examples
│   │   ├── routes/             # TanStack Router pages
│   │   ├── stores/             # Zustand state stores
│   │   ├── hooks/              # Custom React hooks
│   │   └── lib/                # Utilities (Supabase client, etc.)
│   │
│   ├── server/                 # Backend Hono server
│   │   ├── routers/            # tRPC routers
│   │   ├── context.ts          # Request context
│   │   └── trpc.ts             # tRPC setup
│   │
│   └── shared/                 # Shared code
│       ├── schemas/            # Zod schemas
│       └── types/              # TypeScript types
│
├── public/                     # Static assets
├── .env.example                # Environment template
├── AGEND.md                    # Codex and other tool's context
└── CLAUDE.md                   # Claude Code context
```

## Configuration

### Environment Variables

Copy the example file and add your keys:

```bash
cp .env.example .env
```

```env
# AI (OpenRouter) - Get key at https://openrouter.ai/keys
OPENROUTER_API_KEY=sk-or-v1-...

# (Optional) Database (Supabase) - Get from https://supabase.com project settings
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

> **Note:** Many examples work in "demo mode" without API keys configured, using local state instead.

## Example Categories

### AI & Chat
Chat interfaces, streaming responses, summarization, translation, sentiment analysis, vision analysis

### Media
Image generation, image filters, audio transcription, text-to-speech, file uploads

### Data (Supabase)
CRUD operations, realtime subscriptions, authentication, file storage, full-text search, pagination

### Gaming
Multiplayer lobby, leaderboard, dice roller, inventory system, NPC dialogue, character creator

### Data & Forms
Todo list, data tables, search, multi-step wizard, autocomplete, drag & drop, CSV import/export, tags input

### UI Patterns
Theme toggle, notifications, optimistic updates, modals, tooltips, progress indicators, confetti

### Utilities
Counter, timer, keyboard shortcuts, clipboard, QR codes, random generators, JSON formatter

### Charts & Visualization
Line charts, bar charts, pie/donut charts, area charts, sparklines, stats dashboards

### Maps & Location
Interactive maps, geolocation, distance calculator

### Social
Share buttons, reactions, threaded comments

### Calendar & Scheduling
Date picker, calendar view, time slot picker

## Available Scripts

```bash
npm run dev          # Start dev server (client + server)
npm run dev:client   # Start only Vite dev server
npm run dev:server   # Start only tRPC server
npm run build        # Build for production
npm run typecheck    # Run TypeScript type checking
npm run lint         # Run ESLint
```

## Building with AI Assistants

This project includes custom agent prompts for AI-assisted planning and building:

### @vibe-plan
Strategy partner for planning your hackathon project:
- Clarify and refine your idea
- Break down features into achievable scope
- Create technical architecture
- Build a sequenced task list

```
@vibe-plan Help me plan a real-time collaboration app
```

### @vibe-build
Implementation partner for building features:
- Implement using project conventions
- Write type-safe code with Zod schemas
- Create tRPC endpoints and React components
- Follow established patterns

```
@vibe-build Add user authentication with Supabase

### Using with Codex

Codex users should start with `AGENTS.md`, which mirrors the project conventions, patterns, and common commands in a Codex-friendly format.
```

## Adding New Features

### 1. Create a Zod Schema

```typescript
// src/shared/schemas/note.ts
import { z } from 'zod';

export const noteSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1),
  content: z.string(),
  createdAt: z.date(),
});

export type Note = z.infer<typeof noteSchema>;
```

### 2. Create a tRPC Router

```typescript
// src/server/routers/note.ts
import { router, publicProcedure } from '../trpc';
import { noteSchema } from '../../shared/schemas/note';

export const noteRouter = router({
  list: publicProcedure.query(() => notes),
  create: publicProcedure
    .input(noteSchema.omit({ id: true, createdAt: true }))
    .mutation(({ input }) => { /* ... */ }),
});
```

### 3. Create a Route

```typescript
// src/client/routes/notes.tsx
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/notes')({
  component: NotesPage,
});

function NotesPage() {
  const { data: notes } = trpc.note.list.useQuery();
  // ...
}
```

## Adding shadcn/ui Components

```bash
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add dialog
npx shadcn@latest add form
```

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import at [vercel.com/new](https://vercel.com/new)
3. Add environment variables
4. Deploy

### Other Platforms

Works with any Node.js host: Netlify, Railway, Render, Fly.io

```bash
npm run build
# Deploy dist/ folder
```

## Documentation

Visit `/docs` in the app for comprehensive documentation including:
- Getting started guide
- Project structure
- Configuration details
- Examples overview
- Customization guide
- Deployment instructions

## License

MIT - Build something amazing!
