# Crystal People (Lite) — monthly check-in app

Build the complete, clickable check-in tool from your brief on top of the Crystal design system that already exists here. Everything runs on sample data; nothing is connected to a real backend or AI service.

## Where it lives

- The app becomes the home of this project: opening the preview lands on the login screen.
- The design system pages (overview, colors, typography, icons, components) move under `/design-system` and stay fully working.
- The app is kept out of the reusable library, so the design system can still be attached to other projects without the app coming along.

## Where the brief and the design system disagree

Your last line says to keep the current Crystal design system, so these follow the system rather than the brief:

| Brief asks for | What will be built |
| --- | --- |
| Fraunces or Playfair headings | Newsreader (already in place) with Inter |
| Rounded-2xl cards, soft shadows | Restrained corners, flat surfaces with hairlines; shadows only on menus and dialogs |
| Avatars in distinct colors | Tonal steps of the teal and neutral, so the one-accent rule holds |
| Shimmer loading for AI | A quiet pulse and typed-in text, no gradient sweep |

Say so if you would rather change any of these.

## Screens

1. **Login** — demo accounts (1 manager, 3 employees) with one-click sign-in, plus an email field with validation. Session remembered on the device; sign out from the account menu.
2. **Manager overview** — team averages, reviewed vs pending this month, top performers, people needing attention (declining trend), score distribution, six-month team trend, and the AI Team Insight card.
3. **Team** — search, department filter, sort by score or trend; each row shows average, trend, last review month and this month's status.
4. **Submit review** — choose employee, score Output Quality, Attendance and Teamwork on a labelled 1–5 control, comment with character count, live preview, success message. A second review for the same person and month is blocked with a clear message and an option to edit the existing one.
5. **Employee detail** (manager) — history timeline, a trend chart per dimension, all comments.
6. **My dashboard** (employee) — latest scores with radial gauges, overall average, change vs last month, score history chart, monthly table, strengths and focus areas, AI Monthly Insight card.
7. **My feedback** — vertical timeline of manager comments with month and scores.
8. **Settings** — profile and light/dark theme.

Managers and employees only see their own pages; visiting another role's page sends them back to their home.

## AI Review Coach (sample responses for now)

Inside Submit review:
- **Improve with AI** — rewrites the comment, shown as a before/after comparison with Accept and Discard.
- **Quality meter** — Specificity, Constructiveness, Balance; flags vague phrases such as "good job" and asks for a concrete example.
- **Generate draft from scores** — writes a first draft from the three chosen scores.

All three, and both insight cards, are computed from the actual sample data, so they change with the scores rather than showing fixed text.

## Sample data

- 20 employees with Indian names across Engineering, Design, Sales, Operations and HR.
- Six months of reviews each (July–December 2026), with varied, hand-written comments and deliberate patterns: steady performers, improvers, and a few declining so the "needs attention" and insight cards have something real to show.
- December is partly complete, so "pending" is meaningful.
- Reviews you submit are remembered on the device.

## Additions to the design system

New reusable pieces, added to the library and its component gallery: rating scale (1–5 segmented control), radial gauge, timeline, trend indicator, chart frame (line, area, bar styled from the system's colors), toast messages, slide-over panel for the phone menu, and a few extra icons.

## Polish

Skeleton loaders while data loads, empty states for no search results and no reviews, subtle page and list transitions, messages for every action, keyboard and screen-reader support, phone layout for every screen, light and dark.

## Handover files

- `README` — setup, demo logins, structure, and exactly where to plug in Supabase and the AI key.
- `.env.example` — the three placeholder keys, no real values.
- `supabase/schema.sql` — employees and reviews tables with seed rows; a file only, not connected.

## Technical details

- Stack stays as the project is: React 19 + Vite via TanStack Start, Tailwind v4, the system's own Radix-based components in place of stock shadcn, Recharts (already installed). Add `motion` (Framer Motion) and `sonner`.
- Data access isolated in `src/services/` — `employeesService.ts`, `reviewsService.ts`, `aiService.ts` — typed interfaces, mock implementations returning Promises with a small delay; types in `src/services/types.ts`, seed in `src/services/seed/`. Screens read through TanStack Query only, so swapping in Supabase touches only these files.
- App code in `src/app/` (shell, session, feature components). `src/app/**` and `src/services/**` added to `.dsignore`; the barrel never re-exports them.
- Routes: `/` login; pathless `_workspace` layout (sidebar shell + session guard, root stays providers-only) with `/overview`, `/team`, `/team/$employeeId`, `/reviews/new`, `/me`, `/me/feedback`, `/settings`. Showcase routes renamed to `design-system.*`. Each route gets its own head metadata.
- Session and theme read from localStorage after hydration (no server/client mismatch); role guard runs client-side in the layout.
- Duplicate-review rule (one review per employee per month, current month editable) lives in `reviewsService` with a unit test; trend and "needs attention" calculations are pure functions with tests.
- New components follow the existing contract: tokens only, `variant`/`size` props, forwarded refs, barrel export, catalog usage notes. New chart and gauge sizes use data-driven inline dimensions only.
- `AGENTS.md` updated with the app/services/showcase boundaries; `.lovable/system.md` updated for the new components.

## Not verified

This project is set up as a design system. I have not checked whether publishing it produces a shareable live site for the hiring team; I will check that after the build and tell you if a project setting needs changing.
