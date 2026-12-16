import { createFileRoute, Link } from "@tanstack/react-router";
import { ShowcaseShell } from "@/showcase/shell";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Progress } from "@/components/ui/progress";
import { Stat } from "@/components/ui/stat";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowRight, Download } from "@/components/icons";
import { cn, focusRing } from "@/lib/utils";

export const Route = createFileRoute("/design-system/")({
  head: () => ({
    meta: [
      { title: "Crystal People Design System — Overview" },
      {
        name: "description",
        content:
          "The Crystal People design system: one accent, two typefaces and hairlines instead of boxes, for calm and precise people software.",
      },
      { property: "og:title", content: "Crystal People Design System — Overview" },
      {
        property: "og:description",
        content:
          "One accent, two typefaces and hairlines instead of boxes — the foundations of Crystal People.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Overview,
});

const PRINCIPLES = [
  {
    title: "Hairlines before boxes",
    body: "Structure comes from rules, alignment and space. A card is the exception, used when content truly needs a boundary — and it is never lifted by a shadow.",
  },
  {
    title: "Ink first, accent last",
    body: "Actions are ink. The single accent is spent only on focus, selection, links and progress, so that when it appears it means something.",
  },
  {
    title: "Numbers are typography",
    body: "Headcount, scores and dates are set with the same care as headlines: tabular figures, the display serif for the figure that matters, no decorative tiles.",
  },
  {
    title: "Say the plain thing",
    body: "Labels name what a person recognises — “Self review”, “Due 18 Dec” — never system vocabulary. Status colour is used only when status is the message.",
  },
] as const;

const SECTIONS = [
  { to: "/design-system/colors", name: "Colors", detail: "Surfaces, ink, one accent, quiet status — in light and dark" },
  { to: "/design-system/typography", name: "Typography", detail: "Newsreader for display, Inter for work, a ten-step scale" },
  { to: "/design-system/iconography", name: "Iconography", detail: "A curated set of 51 glyphs at one stroke weight" },
  { to: "/design-system/components", name: "Components", detail: "33 building blocks with every variant and state" },
] as const;

const REVIEWS = [
  { name: "Priya Nair", role: "Senior Product Designer", team: "Design", self: "Submitted", manager: "In review", done: 100 },
  { name: "Tomás Ortega", role: "Staff Engineer", team: "Platform", self: "Submitted", manager: "Submitted", done: 100 },
  { name: "Hannah Lindqvist", role: "People Partner", team: "People", self: "In progress", manager: "Not started", done: 60 },
  { name: "Kofi Mensah", role: "Account Executive", team: "Sales", self: "Not started", manager: "Not started", done: 0 },
  { name: "Mei-Ling Zhao", role: "Data Analyst", team: "Analytics", self: "Submitted", manager: "Not started", done: 100 },
] as const;

function statusVariant(status: string) {
  if (status === "Submitted") return "success" as const;
  if (status === "In progress" || status === "In review") return "brand" as const;
  return "outline" as const;
}

function Overview() {
  return (
    <ShowcaseShell>
      <div className="max-w-3xl">
        <p className="mb-5 text-overline font-medium text-muted-foreground uppercase">
          Design System · Version 0.1
        </p>
        <h1 className="font-display text-h1 text-balance md:text-display">
          Calm software for the serious work of managing people.
        </h1>
        <p className="mt-6 max-w-xl text-body-lg text-pretty text-muted-foreground">
          Crystal People is built from a small set of decisions, held consistently: a serif for
          reading, a sans for working, one accent colour, and hairlines instead of boxes. Every
          page of this site is assembled from the tokens and components it documents.
        </p>
      </div>

      <dl className="mt-16 grid grid-cols-2 border-t border-border md:mt-24 md:grid-cols-4">
        {[
          { label: "Color tokens", value: "42", caption: "light and dark" },
          { label: "Type styles", value: "10", caption: "across three families" },
          { label: "Components", value: "33", caption: "typed and accessible" },
          { label: "Icons", value: "51", caption: "one stroke weight" },
        ].map((s, i) => (
          <Stat
            key={s.label}
            label={s.label}
            value={s.value}
            caption={s.caption}
            className={cn(
              "border-border py-6 md:border-l md:pl-6 md:first:border-l-0 md:first:pl-0",
              i % 2 === 1 && "border-l pl-5",
              i > 1 && "border-t md:border-t-0",
            )}
          />
        ))}
      </dl>

      <section className="mt-20 md:mt-28">
        <h2 className="mb-8 text-overline font-medium text-muted-foreground uppercase">
          Principles
        </h2>
        <ol className="grid gap-x-12 md:grid-cols-2">
          {PRINCIPLES.map((p, i) => (
            <li key={p.title} className="grid grid-cols-[2.5rem_1fr] border-t border-border py-6">
              <span className="pt-1 font-mono text-caption text-muted-foreground tabular-nums">
                0{i + 1}
              </span>
              <div>
                <h3 className="font-display text-h2">{p.title}</h3>
                <p className="mt-2 max-w-md text-body text-muted-foreground">{p.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-20 md:mt-28">
        <div className="mb-8 flex items-baseline justify-between gap-4">
          <h2 className="text-overline font-medium text-muted-foreground uppercase">In practice</h2>
          <span className="text-caption text-muted-foreground">
            A real screen, composed only from the system
          </span>
        </div>

        <div className="rounded-lg border border-border bg-card">
          <div className="flex flex-wrap items-start justify-between gap-4 p-5 md:p-7">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="font-display text-h2">H2 2026 performance reviews</h3>
                <Badge variant="brand" dot>
                  In progress
                </Badge>
              </div>
              <p className="mt-1.5 text-ui text-muted-foreground">
                Self reviews close Friday 18 December · Calibration 11–15 January
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary">
                <Icon icon={Download} />
                Export
              </Button>
              <Button>Send reminders</Button>
            </div>
          </div>

          <div className="grid border-t border-border sm:grid-cols-3">
            {[
              { label: "Self reviews", done: 212, total: 248 },
              { label: "Manager reviews", done: 96, total: 248 },
              { label: "Peer feedback requests", done: 631, total: 744 },
            ].map((m) => {
              const pct = Math.round((m.done / m.total) * 100);
              return (
                <div
                  key={m.label}
                  className="border-b border-border p-5 last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0 md:px-7"
                >
                  <p className="text-caption text-muted-foreground">{m.label}</p>
                  <p className="mt-1.5 flex items-baseline gap-1.5">
                    <span className="font-display text-h1 tabular-nums">{pct}%</span>
                    <span className="text-caption text-muted-foreground tabular-nums">
                      {m.done} of {m.total}
                    </span>
                  </p>
                  <Progress value={pct} size="sm" className="mt-3" aria-label={m.label} />
                </div>
              );
            })}
          </div>

          <div className="border-t border-border px-5 md:px-7">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Employee</TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead>Self review</TableHead>
                  <TableHead>Manager review</TableHead>
                  <TableHead align="right">Peer feedback</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {REVIEWS.map((r, i) => (
                  <TableRow key={r.name}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={r.name} size="sm" />
                        <div className="leading-tight">
                          <p className="font-medium">{r.name}</p>
                          <p className="text-caption text-muted-foreground">{r.role}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{r.team}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(r.self)}>{r.self}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(r.manager)}>{r.manager}</Badge>
                    </TableCell>
                    <TableCell align="right" className="text-muted-foreground">
                      {[3, 3, 2, 0, 3][i]} of 3
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </section>

      <section className="mt-20 md:mt-28">
        <h2 className="mb-2 text-overline font-medium text-muted-foreground uppercase">Contents</h2>
        <ul>
          {SECTIONS.map((s, i) => (
            <li key={s.to} className="border-b border-border">
              <Link
                to={s.to}
                className={cn(
                  "group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-2 py-5 md:grid-cols-[2.5rem_14rem_1fr_auto]",
                  focusRing,
                )}
              >
                <span className="font-mono text-caption text-muted-foreground tabular-nums">
                  0{i + 1}
                </span>
                <span className="font-display text-h2">{s.name}</span>
                <span className="col-start-2 text-ui text-muted-foreground md:col-start-3">
                  {s.detail}
                </span>
                <Icon
                  icon={ArrowRight}
                  className="col-start-3 row-start-1 self-center text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground md:col-start-4"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </ShowcaseShell>
  );
}
