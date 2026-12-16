# Crystal People Lite

A monthly performance check-in tool for a team of 20, built by [Kailash Aghav](https://kailashaghav.vercel.app/). A manager scores each person on output quality, attendance and teamwork, writes a comment with help from an AI Review Coach, and sees team trends. Each employee sees their own scores, history and feedback.

Live at https://crystal-people-lite-ruby.vercel.app — Supabase (Postgres) stores employees and reviews, and the AI Review Coach calls Gemini from a server route (`/api/ai`). Without the env vars below, the app falls back to built-in sample data.

## Run it

```bash
bun install
bun run dev        # http://localhost:8080
bunx vitest run    # unit tests for the review rules and score calculations
```

## Demo logins

There is no password. Click an account on the sign-in screen, or type its email.

| Role | Name | Email | What to look at |
| --- | --- | --- | --- |
| Manager | Ananya Krishnan | ananya.krishnan@crystalpeople.in | Overview, team, submit review, employee history |
| Employee | Arjun Mehta | arjun.mehta@crystalpeople.in | A consistently strong record |
| Employee | Pooja Agarwal | pooja.agarwal@crystalpeople.in | A steady six-month improvement |
| Employee | Rohan Deshmukh | rohan.deshmukh@crystalpeople.in | A decline the manager view flags |

The demo is anchored to December 2026: 12 of 20 December reviews are already in, 8 are pending. With Supabase connected, reviews you submit or edit are saved to the database; otherwise they are kept in this browser only.

## Pages

| Path | Who | What |
| --- | --- | --- |
| `/` | Everyone | Sign in |
| `/overview` | Manager | Team averages, December progress, trend, distribution, AI Team Insight |
| `/team` | Manager | Searchable, filterable, sortable list of all 20 people |
| `/team/:id` | Manager | One person's history, per-dimension charts and comments |
| `/reviews/new` | Manager | Submit or edit a review, with the AI Review Coach |
| `/me` | Employee | Latest scores, history, strengths and focus areas, AI Monthly Insight |
| `/me/feedback` | Employee | Timeline of manager comments |
| `/settings` | Everyone | Profile, light or dark theme, restore sample data, sign out |

A manager who opens an employee page (or the reverse) is sent back to their own home.

## Architecture

```text
src/
  services/          All data access. The only folder to change when adding a backend.
    types.ts           Employee, Review and score types (mirror supabase/schema.sql)
    config.ts          Current month, comment limits, date formatting, mock latency
    employeesService.ts  EmployeesService interface + Supabase/seed implementation
    reviewsService.ts    ReviewsService interface + Supabase/seed implementation (duplicate and edit rules)
    aiService.ts         AiService interface + grounded coach/insights (Gemini via /api/ai)
    scoring.ts           Pure calculations: averages, trends, needs-attention
    seed/                20 employees, 1 manager, 112 reviews
  app/               The app: shell, session, role access, queries, feature components
  routes/            One file per page (TanStack Start file routing)
  components/ui/     UI components (tokens in src/styles.css)
supabase/schema.sql  Tables, RLS policies and seed rows.
```

Screens read through TanStack Query (`src/app/queries.ts`), and every service function returns a Promise. When Supabase is configured it is the single source of truth for reads and writes; seed data is only the offline fallback.

Rules worth knowing:

- **One review per employee per month.** `reviewsService.submit` rejects a second one with `DuplicateReviewError`; the form shows the existing review and offers to edit it.
- **Only the current month can be edited.** `reviewsService.update` rejects anything older with `ReviewLockedError`.
- **Comments are 40 to 600 characters.**
- **Trend** is the mean of a person's last two check-ins minus the mean of their first two. A change of 0.3 or more shows an arrow; a fall of 0.5 or more puts them under "Needs attention".

## Environment

| Variable | Where | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Browser (public) | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Browser (public) | Supabase publishable/anon key; access is limited by RLS |
| `GEMINI_API_KEY` | Server only | Gemini key for `/api/ai`; never prefix it with `VITE_` |

To set up a fresh database: create a Supabase project, run `supabase/schema.sql` in its SQL editor, then set the variables above (see `.env.example`).

The AI Review Coach only rewrites the manager's own words using the scores they gave — it never invents facts about an employee, and it asks for a concrete example when a comment is vague. A grounded local fallback runs if Gemini is unavailable.

Demo sign-in has no password and the schema ships demo RLS policies for sample data only. Before real employee data: add real authentication, tighten the policies, and move `role` into its own table so nobody can change their own role.
