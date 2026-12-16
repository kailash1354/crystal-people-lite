import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Band, PageHeader, ShowcaseShell, Token } from "@/showcase/shell";

export const Route = createFileRoute("/design-system/typography")({
  head: () => ({
    meta: [
      { title: "Typography — Crystal People Design System" },
      {
        name: "description",
        content:
          "The Crystal People type system: Newsreader for display, Inter for interface text, JetBrains Mono for code, and a ten-step scale.",
      },
      { property: "og:title", content: "Typography — Crystal People Design System" },
      {
        property: "og:description",
        content: "Three families and a ten-step scale, shown with real product copy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TypographyPage,
});

const FAMILIES = [
  {
    name: "Newsreader",
    token: "font-display",
    className: "font-display",
    weights: "Regular 400 · Italic 400",
    use: "Display, page and section headings, headline figures",
  },
  {
    name: "Inter",
    token: "font-sans",
    className: "font-sans",
    weights: "Regular 400 · Medium 500 · Semibold 600",
    use: "Everything people work in: body, controls, tables, labels",
  },
  {
    name: "JetBrains Mono",
    token: "font-mono",
    className: "font-mono",
    weights: "Regular 400",
    use: "Code, token names, identifiers and ordinals",
  },
] as const;

const SCALE: { token: string; label: string; sample: ReactNode }[] = [
  {
    token: "font-display text-display",
    label: "Display",
    sample: <p className="font-display text-h1 md:text-display">People are the work.</p>,
  },
  {
    token: "font-display text-h1",
    label: "Heading 1",
    sample: <p className="font-display text-h1">Performance reviews, H2 2026</p>,
  },
  {
    token: "font-display text-h2",
    label: "Heading 2",
    sample: <p className="font-display text-h2">Goals aligned to company priorities</p>,
  },
  {
    token: "text-h3 font-semibold",
    label: "Heading 3",
    sample: <p className="text-h3 font-semibold">Engineering · 64 people in 7 teams</p>,
  },
  {
    token: "text-h4 font-semibold",
    label: "Heading 4",
    sample: <p className="text-h4 font-semibold">Upcoming one-on-ones</p>,
  },
  {
    token: "text-body-lg",
    label: "Lead",
    sample: (
      <p className="max-w-xl text-body-lg text-muted-foreground">
        A review is a conversation with a paper trail. Write what you would say across the table.
      </p>
    ),
  },
  {
    token: "text-body",
    label: "Body",
    sample: (
      <p className="max-w-xl text-body">
        Priya led the redesign of the onboarding checklist, cutting time-to-first-goal for new
        hires from nine days to four. She ran the research herself and brought engineering in
        early, which is why the launch needed no follow-up release.
      </p>
    ),
  },
  {
    token: "text-ui",
    label: "Interface",
    sample: <p className="text-ui">Tomás Ortega submitted his self review 2 hours ago</p>,
  },
  {
    token: "text-caption",
    label: "Caption",
    sample: (
      <p className="text-caption text-muted-foreground">Last synced 16 Dec 2026 at 09:42</p>
    ),
  },
  {
    token: "text-overline uppercase",
    label: "Overline",
    sample: (
      <p className="text-overline font-medium text-muted-foreground uppercase">Review cycle</p>
    ),
  },
];

function TypographyPage() {
  return (
    <ShowcaseShell>
      <PageHeader
        eyebrow="Foundations"
        title="Typography"
        lede="A serif for reading and a sans for working. Hierarchy comes from size and face, rarely from weight, and never from colour."
      />

      <Band title="Families" note="Three typefaces, self-hosted with the system.">
        <ul>
          {FAMILIES.map((f) => (
            <li
              key={f.name}
              className="grid gap-x-8 gap-y-3 border-b border-border py-6 first:pt-0 sm:grid-cols-[7rem_1fr]"
            >
              <span className={`${f.className} text-display leading-none`}>Aa</span>
              <div className="flex flex-col gap-1">
                <p className={`${f.className} text-h2`}>{f.name}</p>
                <p className="text-ui text-muted-foreground">{f.use}</p>
                <p className="text-caption text-muted-foreground">{f.weights}</p>
                <Token>{f.token}</Token>
              </div>
            </li>
          ))}
        </ul>
      </Band>

      <Band title="Scale" note="Ten steps. Each sets its own line height and tracking.">
        <ul>
          {SCALE.map((s) => (
            <li
              key={s.label}
              className="grid gap-x-8 gap-y-2 border-b border-border py-6 first:pt-0 sm:grid-cols-[11rem_1fr] sm:items-baseline"
            >
              <div className="flex flex-col gap-0.5">
                <span className="text-caption text-muted-foreground">{s.label}</span>
                <Token>{s.token}</Token>
              </div>
              <div className="min-w-0">{s.sample}</div>
            </li>
          ))}
        </ul>
      </Band>

      <Band title="Inline styles" note="Links, emphasis, code, quotes and lists.">
        <div className="flex max-w-xl flex-col gap-8">
          <div className="flex flex-col gap-2">
            <p className="text-body">
              Feedback is visible to the recipient and their manager. Read the{" "}
              <a
                href="#inline"
                className="text-brand underline decoration-brand/40 underline-offset-4 hover:decoration-brand"
              >
                feedback visibility policy
              </a>{" "}
              before you <em className="font-display text-body-lg italic">share</em> a draft, or
              reference a goal by its key, such as{" "}
              <code className="rounded-sm bg-muted px-1 py-0.5 font-mono text-caption">
                GOAL-2291
              </code>
              .
            </p>
            <Token>text-brand underline · font-display italic · font-mono bg-muted</Token>
          </div>

          <div className="flex flex-col gap-2">
            <blockquote className="border-l border-border-strong pl-5 font-display text-h2 text-pretty italic">
              Hannah makes hard conversations feel like a favour. I left our calibration session
              clearer than I arrived.
            </blockquote>
            <Token>font-display text-h2 italic border-l border-border-strong</Token>
          </div>

          <div className="flex flex-col gap-2">
            <ul className="flex list-disc flex-col gap-1.5 pl-5 text-body marker:text-muted-foreground">
              <li>Self review, due 18 December</li>
              <li>Three peer nominations, approved by your manager</li>
              <li>Manager review, shared in January after calibration</li>
            </ul>
            <Token>list-disc text-body marker:text-muted-foreground</Token>
          </div>
        </div>
      </Band>
    </ShowcaseShell>
  );
}
