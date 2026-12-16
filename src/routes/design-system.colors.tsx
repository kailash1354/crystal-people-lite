import { createFileRoute } from "@tanstack/react-router";
import { Band, PageHeader, ShowcaseShell, Token } from "@/showcase/shell";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/design-system/colors")({
  head: () => ({
    meta: [
      { title: "Colors — Crystal People Design System" },
      {
        name: "description",
        content:
          "Every Crystal People color token by role: surfaces, ink, the single accent, status and lines, in light and dark.",
      },
      { property: "og:title", content: "Colors — Crystal People Design System" },
      {
        property: "og:description",
        content: "Surfaces, ink, one accent and quiet status colors — labelled by token and role.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ColorsPage,
});

type Swatch = { bg: string; fg?: string; token: string; pair?: string; role: string };

const GROUPS: { title: string; note: string; swatches: Swatch[] }[] = [
  {
    title: "Surfaces",
    note: "Near-white paper tones. Depth comes from a step in tone, never from shadow.",
    swatches: [
      { bg: "bg-background", fg: "text-foreground", token: "bg-background", pair: "text-foreground", role: "Page canvas and default text" },
      { bg: "bg-card", fg: "text-card-foreground", token: "bg-card", pair: "text-card-foreground", role: "Cards, inputs, table surfaces" },
      { bg: "bg-popover", fg: "text-popover-foreground", token: "bg-popover", pair: "text-popover-foreground", role: "Menus, dialogs, floating layers" },
      { bg: "bg-muted", fg: "text-muted-foreground", token: "bg-muted", pair: "text-muted-foreground", role: "Quiet fill; secondary text" },
      { bg: "bg-secondary", fg: "text-secondary-foreground", token: "bg-secondary", pair: "text-secondary-foreground", role: "Neutral badges, tracks, avatars" },
      { bg: "bg-accent", fg: "text-accent-foreground", token: "bg-accent", pair: "text-accent-foreground", role: "Hover and highlighted rows" },
      { bg: "bg-sidebar", fg: "text-sidebar-foreground", token: "bg-sidebar", pair: "text-sidebar-foreground", role: "Navigation rail" },
      { bg: "bg-sidebar-accent", fg: "text-sidebar-accent-foreground", token: "bg-sidebar-accent", pair: "text-sidebar-accent-foreground", role: "Active item in the rail" },
    ],
  },
  {
    title: "Ink",
    note: "The default action colour. Most buttons are ink, not accent.",
    swatches: [
      { bg: "bg-primary", fg: "text-primary-foreground", token: "bg-primary", pair: "text-primary-foreground", role: "Primary action, checked controls, tooltips" },
    ],
  },
  {
    title: "Accent",
    note: "The only hue in the system. Reserved for focus, links, selection and progress.",
    swatches: [
      { bg: "bg-brand", fg: "text-brand-foreground", token: "bg-brand", pair: "text-brand-foreground", role: "Focus ring, links, progress, the key moment" },
      { bg: "bg-brand-subtle", fg: "text-brand-subtle-foreground", token: "bg-brand-subtle", pair: "text-brand-subtle-foreground", role: "Selected rows, in-progress status" },
    ],
  },
  {
    title: "Status",
    note: "Desaturated on purpose. Used only when the status itself is the message.",
    swatches: [
      { bg: "bg-success-subtle", fg: "text-success", token: "bg-success-subtle", pair: "text-success", role: "Complete, on track" },
      { bg: "bg-warning-subtle", fg: "text-warning", token: "bg-warning-subtle", pair: "text-warning", role: "At risk, due soon" },
      { bg: "bg-destructive-subtle", fg: "text-destructive", token: "bg-destructive-subtle", pair: "text-destructive", role: "Overdue, error, blocked" },
      { bg: "bg-destructive", fg: "text-destructive-foreground", token: "bg-destructive", pair: "text-destructive-foreground", role: "Irreversible action" },
      { bg: "bg-success", token: "bg-success", role: "Solid fill: progress, chart marks" },
      { bg: "bg-warning", token: "bg-warning", role: "Solid fill: progress, chart marks" },
    ],
  },
  {
    title: "Lines",
    note: "Hairlines carry the layout. Three weights and a focus colour.",
    swatches: [
      { bg: "bg-border", token: "border-border", role: "Default hairline and dividers" },
      { bg: "bg-border-strong", token: "border-border-strong", role: "Outlined buttons, dashed empty states" },
      { bg: "bg-input", token: "border-input", role: "Form control outline" },
      { bg: "bg-ring", token: "outline-ring", role: "Keyboard focus" },
    ],
  },
  {
    title: "Data",
    note: "A single-hue ramp plus two neutrals, so charts stay as calm as the page.",
    swatches: [
      { bg: "bg-chart-1", token: "bg-chart-1", role: "Primary series" },
      { bg: "bg-chart-2", token: "bg-chart-2", role: "Second series" },
      { bg: "bg-chart-3", token: "bg-chart-3", role: "Third series" },
      { bg: "bg-chart-4", token: "bg-chart-4", role: "Comparison or benchmark" },
      { bg: "bg-chart-5", token: "bg-chart-5", role: "Remainder, empty" },
    ],
  },
];

function ColorsPage() {
  return (
    <ShowcaseShell>
      <PageHeader
        eyebrow="Foundations"
        title="Colors"
        lede="Paper, ink and one accent. Reach for a token by its role; switch the theme in the header to check every pairing in dark."
      />
      {GROUPS.map((group) => (
        <Band key={group.title} title={group.title} note={group.note}>
          <ul className="grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4">
            {group.swatches.map((s) => (
              <li key={s.token}>
                <div
                  className={cn(
                    "flex h-20 items-end rounded-md border border-border p-3",
                    s.bg,
                    s.fg,
                  )}
                >
                  {s.fg ? <span className="font-display text-h2 leading-none">Aa</span> : null}
                </div>
                <div className="mt-2.5 flex flex-col gap-0.5">
                  <Token className="text-foreground">{s.token}</Token>
                  {s.pair ? <Token>{s.pair}</Token> : null}
                  <p className="mt-1 text-caption text-muted-foreground">{s.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </Band>
      ))}
    </ShowcaseShell>
  );
}
