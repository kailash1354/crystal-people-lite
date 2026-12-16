# Architecture rules

- Components live in `src/components/ui/`, one file per component, and are re-exported from `src/index.ts` — the barrel is what consumers and the publish catalog read.
- The showcase (`src/showcase/`, `src/routes/`) is preview-only and listed in `.dsignore`; it must be built only from the system's own tokens and components so it proves the system.
- Showcase chrome is a `ShowcaseShell` component used by each route, not root-route layout — `__root.tsx` stays providers-only because canvas preview routes render inside it.
- Custom type-scale utilities are registered with tailwind-merge in `src/lib/utils.ts`; add any new `text-*` size there or `cn()` will drop it next to a colour class.
- Fonts load from Fontsource variable packages imported in `src/styles.css` (Inter, Newsreader + italic, JetBrains Mono), so the repo builds without binary font files.
- Product icons are re-exported from `src/components/icons.ts`; add a glyph there before using it so the curated set stays explicit.
- The Crystal People Lite app lives in `src/app/` (shell, session, feature components) with pages in `src/routes/`; both are excluded from the published library, so nothing in `src/components/`, `src/lib/` or `src/index.ts` may import from them.
- All data access goes through `src/services/` behind typed interfaces returning Promises, and screens read it only via TanStack Query in `src/app/queries.ts` — a backend swap must touch only the service files.
- Business rules (duplicate reviews, edit window, trend and attention thresholds) live in `src/services/reviewsService.ts` and `src/services/scoring.ts` with vitest tests beside them; keep rules out of route components.
- Signed-in pages sit under the pathless `_workspace` layout, which owns the session guard, role check (`src/app/access.ts`) and app chrome; session and theme are read from localStorage after hydration, so those pages render client-side.
- The design system showcase is served under `/design-system/*`; `/` belongs to the app's sign-in.
- Keep the literal `/index` route as a redirect to `/` so saved preview addresses still open the app; bracket escaping prevents collision with the home index route.
- Charts use Recharts through `ChartFrame`, `chartColors`, `chartAxis` and `chartGrid`; never pass a raw colour to a Recharts prop.
