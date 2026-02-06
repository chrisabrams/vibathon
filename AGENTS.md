# AGENTS.md

This file provides context for Codex (and other AI assistants) when working with this project.

## Project Overview

Vibathon is a full-stack hackathon starter kit with 50+ example patterns. It's designed for rapid prototyping with AI assistance.

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, TanStack Router/Query, Zustand, Tailwind CSS, shadcn/ui
- **Backend**: Hono server, tRPC for type-safe APIs
- **Database**: Supabase (PostgreSQL with realtime, auth, storage)
- **AI**: OpenRouter for LLM access (chat, vision, image gen)
- **Charts**: Recharts
- **Maps**: React-Leaflet with OpenStreetMap

## Directory Structure

```
src/
├── client/                     # React frontend
│   ├── components/
│   │   ├── ui/                 # shadcn/ui primitives (Button, Card, etc.)
│   │   └── features/
│   │       └── examples/       # 50+ example components
│   ├── routes/                 # TanStack Router file-based routes
│   ├── stores/                 # Zustand stores
│   ├── hooks/                  # Custom hooks
│   └── lib/
│       ├── trpc.ts             # tRPC client setup
│       └── supabase.ts         # Supabase client
│
├── server/                     # Hono backend
│   ├── routers/                # tRPC routers (ai.ts, todo.ts, etc.)
│   ├── trpc.ts                 # tRPC setup
│   └── index.ts                # Server entry point
│
└── shared/
    └── schemas/                # Zod schemas shared between client/server
```

## Key Patterns

### Adding a New Route

Create a file in `src/client/routes/`:

```typescript
// src/client/routes/my-page.tsx
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/my-page')({
  component: MyPage,
});

function MyPage() {
  return <div>My Page</div>;
}
```

### Adding a New Example

1. Create component in `src/client/components/features/examples/MyExample.tsx`
2. Import in `src/client/routes/example.$exampleId.tsx`
3. Add to `exampleComponents` map
4. Add listing in `src/client/routes/example.index.tsx`

### Creating a tRPC Router

```typescript
// src/server/routers/myfeature.ts
import { router, publicProcedure } from '../trpc';
import { z } from 'zod';

export const myRouter = router({
  getData: publicProcedure.query(() => {
    return { message: 'Hello' };
  }),

  createItem: publicProcedure
    .input(z.object({ name: z.string() }))
    .mutation(({ input }) => {
      return { id: '1', name: input.name };
    }),
});
```

Then add to `src/server/routers/index.ts`:

```typescript
import { myRouter } from './myfeature';

export const appRouter = router({
  // ... existing routers
  my: myRouter,
});
```

### Using Supabase

```typescript
import { supabase, isSupabaseConfigured } from '@/client/lib/supabase';

// Check if configured (for demo mode fallback)
if (!isSupabaseConfigured()) {
  // Use local state instead
}

// Query data
const { data, error } = await supabase
  .from('items')
  .select('*');

// Realtime subscription
const channel = supabase
  .channel('items')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'items' },
    (payload) => console.log(payload))
  .subscribe();
```

### Using OpenRouter AI

```typescript
// In a tRPC router
const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    model: 'anthropic/claude-3.5-sonnet',
    messages: [{ role: 'user', content: 'Hello' }],
  }),
});
```

### Demo Mode Pattern

Many examples support "demo mode" when external services aren't configured:

```typescript
const [items, setItems] = useState<Item[]>(DEMO_ITEMS);
const [isDemoMode] = useState(!isSupabaseConfigured());

// Use local state in demo mode, Supabase when configured
```

## Styling

- Uses Tailwind CSS with CSS variables for theming
- shadcn/ui components in `src/client/components/ui/`
- Theme toggle persisted via Zustand in `src/client/stores/theme.ts`
- Colors defined in `src/client/index.css`

## Common Commands

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run typecheck    # Type check
npm run lint         # Lint code
```

## Environment Variables

```env
OPENROUTER_API_KEY=sk-or-...      # AI features
VITE_SUPABASE_URL=https://...     # Database
VITE_SUPABASE_ANON_KEY=eyJ...     # Database auth
```

## Important Files

- `src/client/routes/__root.tsx` - Root layout with nav
- `src/client/routes/example.index.tsx` - Examples listing page
- `src/client/routes/example.$exampleId.tsx` - Example detail routing
- `src/client/routes/docs.index.tsx` - Documentation page
- `src/server/routers/index.ts` - All tRPC routers
- `src/client/lib/trpc.ts` - tRPC client config

## Example Categories

| Category | Examples |
|----------|----------|
| AI & Chat | chat, streaming, summarizer, writing, translator, sentiment |
| Media | imagegen, vision, image-filters, audio-transcription, text-to-speech, upload |
| Data (Supabase) | supabase-crud, supabase-realtime, supabase-auth, supabase-storage, supabase-search, supabase-pagination |
| Gaming | lobby, leaderboard, dice, inventory, npc, character, story |
| Data & Forms | todo, table, search, wizard, autocomplete, dragdrop, csv, tags, autosave |
| UI Patterns | theme, notifications, optimistic, modal, tooltips, progress, confetti |
| Utilities | counter, timer, shortcuts, clipboard, qrcode, random, json |
| Charts | linebar, piedonut, areachart, stats |
| Maps | map, geolocation, distance |
| Social | share, reactions, comments |
| Calendar | datepicker, calendar, timeslots |

## Tips for Codex

1. **Check existing patterns first** - Look at similar examples before creating new features
2. **Use demo mode** - When adding Supabase features, include demo mode fallback
3. **Type everything** - Use Zod schemas and TypeScript throughout
4. **Follow file conventions** - Match existing naming and structure
5. **Update route files** - When adding examples, update both index and detail routes
6. **Test builds** - Run `npm run build` to catch TypeScript errors

## Existing Assistant Prompts

Custom prompts live in `.claude/agents/` (from the original Claude Code setup). You can reuse them as general guidance for planning and building, even if you're not using Claude:

- `vibe-plan.md` - Product and architecture planning
- `vibe-build.md` - Implementation guidance and conventions
