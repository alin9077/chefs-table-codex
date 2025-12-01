## Chef’s Table – Interactive Restaurant Menu Platform

Chef’s Table turns static restaurant PDFs into cinematic, Material 3 menus powered by Supabase, Google Gemini, and Replicate SDXL.

### Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS, shadcn UI, Material 3 tokens, Framer Motion |
| Data/Auth | Supabase (PostgreSQL, Google OAuth, Storage) |
| AI | Google Gemini 1.5 Flash, Replicate SDXL |
| DX | @dnd-kit/core, ESLint, npm scripts |

### Prerequisites

- Node.js 18+
- Supabase project with Google OAuth configured
- Replicate API token
- Gemini API key

### Environment Variables

Copy `.env.local.example` → `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
GOOGLE_GEMINI_API_KEY=
REPLICATE_API_TOKEN=
```

### Setup

```bash
npm install
# push the SQL in supabase/migrations via Supabase CLI or dashboard
npm run dev
```

- Dashboard routes: http://localhost:3000/dashboard
- Public menus: http://localhost:3000/r/[slug]

### npm Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run lint` | ESLint (Next.js config) |

### Features

- **Auth & Onboarding** – Supabase Google OAuth, multi-step upload → review → publish wizard.
- **Menu Ingestion** – Drag/drop uploader, URL ingestion, Gemini-powered extraction with post-processing (dedupe, category inference, price normalization).
- **Menu Editor** – Inline editing, validation, @dnd-kit reordering, image gallery with manual uploads + Replicate SDXL generations.
- **Public Experience** – `/r/[slug]` hero section, specialties chips, sticky category filter, animated cards, dish detail bottom sheet, view counter & share links.

### Deployment

1. Run Supabase migrations (`supabase db push` or execute SQL in dashboard).
2. Configure all environment variables in Vercel.
3. `npm run build` to verify locally, then deploy via `vercel deploy`.
4. `vercel.json` (included) can be extended for headers, rewrites, or image domains if needed (Next.js image domains already configured in `next.config.mjs`).

Happy cooking! 🍽️
