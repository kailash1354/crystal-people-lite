# Crystal People Design System

Crystal People is people software — reviews, goals, feedback, one-on-ones, headcount. The interface is **calm, precise and editorial**: generous whitespace, restrained colour, a clear typographic hierarchy. The quality bar is Linear and Lattice. If a screen could be mistaken for a generic dashboard template, it is wrong — redesign it.

Token values live in `design-tokens.md`, the component API in `components.md`. This file is the reasoning and the rules.

## Principles

1. **Hairlines before boxes.** Structure comes from `border-border` rules, alignment and space. Use a `Card` only when content needs a real boundary. Never nest cards.
2. **Ink first, accent last.** Default actions are ink (`Button` `variant="primary"`). The single accent (`brand`) is spent on focus, links, selection, progress and at most one key action per flow.
3. **Numbers are typography.** Set headline figures in the display serif (`Stat`, or `font-display text-h1 tabular-nums`). Lay several out in one hairline-divided row — not a grid of tiles.
4. **Say the plain thing.** Real labels, real names, real dates ("Self review", "Due 18 Dec"). No filler copy, ever.

## Hard constraints

- **Tokens only.** Never write raw colour values (hex, rgb, hsl, oklch) or Tailwind palette classes (`bg-blue-500`, `text-gray-600`) in components or pages. Use semantic utilities: `bg-background`, `bg-card`, `bg-muted`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-brand`, `text-brand`, and the status pairs (`bg-success-subtle text-success`, etc.).
- **One accent.** `brand` is the only hue. Do not introduce a second accent, and do not use status colours decoratively — they appear only when status is the message.
- **No gradients, no glass, no glow.** No `bg-gradient-*`, no `backdrop-blur` surfaces, no blurred blobs, no coloured shadows.
- **Shadows are for floating layers only.** `shadow-overlay` on menus, dialogs and popovers; `shadow-xs` on controls. Cards and sections are flat.
- **Restrained radius.** Controls `rounded-md`, cards `rounded-lg`, dialogs `rounded-xl`, badges `rounded-sm`. `rounded-full` only for avatars, switches and progress tracks. Never pill-shaped buttons or bubbly cards.
- **Type scale only.** Use `text-display`, `text-h1`–`text-h4`, `text-body-lg`, `text-body`, `text-ui`, `text-caption`, `text-overline`. Do not use Tailwind's default `text-sm` / `text-xl` sizes or arbitrary font sizes.
- **Two voices.** `font-display` (Newsreader) for display, h1, h2 and headline figures, at regular weight. `font-sans` (Inter) for everything else; weights 400, 500, 600 only. `font-mono` for code and identifiers. Never bold the serif.
- **Icons** come from the curated set: `import { Users } from "@/components/icons"` and render with `<Icon icon={Users} />`. Never import from `lucide-react` directly in product code, never change stroke width, and **never use emoji as icons**.
- **No inline styles**, except for data-driven dimensions (a progress or chart width).
- **No invented content.** No lorem ipsum, fake logos, fake testimonials or stock illustration. Use realistic people-ops data.
- **Compose, don't fork.** Pick a look through `variant` and `size` props. Do not restyle a component's colours through `className`; `className` is for layout (width, margin, grid placement).

## Layout

- Spacing follows the 4px Tailwind scale; prefer `gap-*` on a flex/grid parent to margins on children. Section rhythm: `py-10`–`py-12` between hairline-separated bands, `mt-20`–`mt-28` between major page sections.
- Page container: `mx-auto max-w-6xl px-5 md:px-10`. Reading measure: `max-w-xl` to `max-w-2xl`.
- Page headers are quiet: an overline, a serif title, one muted sentence. No hero sections, no centred marketing layouts inside the product.
- Dense product UI uses `text-ui`; reading content uses `text-body`. Secondary text is `text-muted-foreground`, never a lighter weight.
- Tables: hairline rows, no zebra stripes, numbers right-aligned with `align="right"`.

## Preferred patterns

```tsx
// Page header
<p className="text-overline font-medium uppercase text-muted-foreground">Review cycle</p>
<Heading as="h1" size="h1">H2 2026 performance reviews</Heading>
<Text tone="muted">Self reviews close Friday 18 December.</Text>

// A row of figures — hairlines, not cards
<div className="grid sm:grid-cols-3">
  <Stat label="Engagement score" value="78" delta="+4 pts" trend="positive" caption="vs. March pulse" className="sm:pr-6" />
  <Stat label="Headcount" value="248" className="border-border sm:border-l sm:px-6" />
</div>

// Form field — Field wires label, hint and error
<Field label="Work email" hint="Used for review reminders.">
  <Input type="email" />
</Field>

// Status
<Badge variant="success" dot>On track</Badge>
```

## Data and feedback

- **Charts** are Recharts inside `ChartFrame`, coloured only from `chartColors.series` and using `chartAxis` / `chartGrid`. Distinguish series by dash pattern as well as colour, show a `ChartLegend`, and never use gradient fills. Every chart has an `aria-label` and the same numbers available as text or a table nearby.
- **A single proportion** (a score out of five, reviews submitted) is a `RadialGauge` with the figure inside it. **A change** is a `Trend`, never a bare coloured number.
- **Scoring** uses `RatingScale`, not stars or a slider.
- **History** is a `Timeline`, newest first, with the current entry marked `variant="brand"`.
- **Confirmation** of an action is a toast (`toast.success("Review submitted")`), with `Toaster` mounted once at the root. Anything the person must read or act on stays on the page as a `Callout`.
- **People** in a list get an `Avatar` whose `tone` varies between ink and the one accent. Never give avatars their own colours.

## Accessibility

- Every interactive element is a real `<button>`, `<a>` or form control, reachable by keyboard, with the system focus ring (`focusRing` from `@/lib/utils`). Never remove it.
- Icon-only buttons need `aria-label` and a `Tooltip`.
- Every form control has a visible label (`Field` or `Label`); placeholders are not labels.
- `Dialog` always has a `DialogTitle`. `Progress` always has an `aria-label`.
- Never signal status by colour alone — pair it with text.
- Both themes are supported; verify new UI in light and dark (`.dark` on the root element).

## Stack

React 19, Tailwind CSS v4 (tokens in `src/styles.css`), class-variance-authority for variants, Radix primitives for dialogs, sheets, menus, tabs, tooltips, checkboxes, switches and avatars, Recharts for charts, Sonner for toasts, and a curated subset of Lucide icons. Fonts are self-hosted from `src/assets/fonts` and loaded by the theme file.
