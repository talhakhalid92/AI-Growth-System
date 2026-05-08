# GrowthOS AI

GrowthOS AI is a Next.js MVP for an internal agency dashboard that generates content, outreach copy, website audits, lead magnets, and manages simple CRM leads.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-style components
- Supabase auth and database
- OpenRouter AI API

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` from `.env.example`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
OPENROUTER_API_KEY=your_openrouter_key
OPENROUTER_MODEL=openrouter/free
OPENROUTER_FALLBACK_MODEL=qwen/qwen3-coder:free
IMAGE_PROVIDER=prompt-only
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

3. In Supabase, run the SQL in `supabase/migrations/001_initial_schema.sql`.

4. Enable email/password auth in Supabase Authentication.

5. Run locally:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Supabase Notes

The migration creates:

- `profiles`
- `client_profiles`
- `generated_outputs`
- `leads`

Row level security is enabled on every table. Users can only read and write their own rows. The `client_profiles`, `generated_outputs`, and `leads` tables default `user_id` to `auth.uid()`, so browser inserts work with the anon key and active user session.

## OpenRouter Notes

AI generation happens through `app/api/ai/generate/route.ts`, which calls `lib/ai.ts`. Do not expose `OPENROUTER_API_KEY` to the browser. Change the model with:

```bash
OPENROUTER_MODEL=openrouter/free
```

Set `OPENROUTER_FALLBACK_MODEL` to another OpenRouter model if you want automatic retry on a secondary model.

## Main Routes

- `/login`
- `/dashboard`
- `/dashboard/clients`
- `/dashboard/content`
- `/dashboard/outreach`
- `/dashboard/audit`
- `/dashboard/lead-magnet`
- `/dashboard/leads`
- `/dashboard/outputs`
- `/settings`
