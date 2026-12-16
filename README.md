# Crystal People Lite

A monthly performance check-in tool for a team of 20, built on the Crystal People design system. A manager scores each person on output quality, attendance and teamwork, writes a comment with help from an AI Review Coach, and sees team trends. Each employee sees their own scores, history and feedback.

Everything runs on sample data in the browser. No backend and no AI service are connected.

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

The demo is anchored to December 2026: 12 of 20 December reviews are already in, 8 are pending. Reviews you submit or edit are saved in this browser only; Settings → Restore sample data clears them.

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
| `/design-system` | Everyone | The design system's own documentation |

A manager who opens an employee page (or the reverse) is sent back to their own home.

## Architecture

```text
src/
  services/          All data access. The only folder to change when adding a backend.
    types.ts           Employee, Review and score types (mirror supabase/schema.sql)
    config.ts          Current month, comment limits, date formatting, mock latency
    employeesService.ts  EmployeesService interface + mock
    reviewsService.ts    ReviewsService interface + mock (duplicate and edit rules)
    aiService.ts         AiService interface + mock (coach, insights)
    scoring.ts           Pure calculations: averages, trends, needs-attention
    seed/                20 employees, 1 manager, 112 reviews
  app/               The app: shell, session, role access, queries, feature components
  routes/            One file per page (TanStack Start file routing)
  components/ui/     The Crystal People design system components
  showcase/          Design system documentation pages
supabase/schema.sql  Tables, policies and seed rows. Not connected.
```

Screens never import a service directly. They read through TanStack Query (`src/app/queries.ts`), and every service function returns a Promise, so the mock and a real backend are interchangeable.

Rules worth knowing:

- **One review per employee per month.** `reviewsService.submit` rejects a second one with `DuplicateReviewError`; the form shows the existing review and offers to edit it.
- **Only the current month can be edited.** `reviewsService.update` rejects anything older with `ReviewLockedError`.
- **Comments are 40 to 600 characters.**
- **Trend** is the mean of a person's last two check-ins minus the mean of their first two. A change of 0.3 or more shows an arrow; a fall of 0.5 or more puts them under "Needs attention".

## Connecting Supabase

1. Create a Supabase project and run `supabase/schema.sql` in its SQL editor. It creates `employees` and `reviews`, row level security policies, and the same seed data the app shows today.
2. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. `bun add @supabase/supabase-js`, then create one client:
   ```ts
   // src/services/supabaseClient.ts
   import { createClient } from "@supabase/supabase-js";
   export const supabase = createClient(
     import.meta.env.VITE_SUPABASE_URL,
     import.meta.env.VITE_SUPABASE_ANON_KEY,
   );
   ```
4. Replace the function bodies in `src/services/employeesService.ts` and `src/services/reviewsService.ts`. Keep the exported interfaces and error classes. Column names are snake_case in the database and camelCase in the app (`output_quality` ↔ `outputQuality`), so map them in these two files. Map Postgres error `23505` on insert to `DuplicateReviewError`.
5. Replace the internals of `src/app/session.tsx` with Supabase Auth, keeping the `useSession()` shape. This is the one file outside `src/services/` that changes, because the demo sign-in has no real authentication.
6. In `src/services/config.ts`, derive `CURRENT_MONTH` from today's date instead of the fixed demo month.

The schema keeps `role` on the `employees` table to stay small. For production, move roles into their own table so nobody can change their own role.

## Connecting an AI API

All AI behaviour is in `src/services/aiService.ts`. Each function documents its input and output:

| Function | Used by | Returns |
| --- | --- | --- |
| `analyzeComment` | Quality meter and flags | Three 0–100 scores and up to four flags |
| `improveComment` | Improve with AI | The rewritten comment |
| `draftFromScores` | Generate draft from scores | A draft comment |
| `getEmployeeInsight` | AI Monthly Insight | Summary, strongest dimension, focus area, action |
| `getTeamInsight` | AI Team Insight | Headline, decline risks, recognition list |

Replace each body with a call to your provider and return the same shape. Any `VITE_`-prefixed variable is bundled into the browser, so `VITE_AI_API_KEY` is fine for a local experiment but not for a deployed app: make the request from a server function and keep the key in an unprefixed server variable.

## Design system

The interface is built only from the Crystal People design system in `src/components/ui/` (tokens in `src/styles.css`, rules in `.lovable/system.md`). The app and its services are excluded from the published library through `.dsignore`.
