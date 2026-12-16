import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { CodeSnippet, PageHeader, ShowcaseShell } from "@/showcase/shell";
import { SECTIONS } from "@/showcase/sections";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Search } from "@/components/icons";
import { cn, focusRing } from "@/lib/utils";

export const Route = createFileRoute("/design-system/components")({
  head: () => ({
    meta: [
      { title: "Components — Crystal People Design System" },
      {
        name: "description",
        content:
          "All 33 Crystal People components with every variant and state, live examples and copyable code.",
      },
      { property: "og:title", content: "Components — Crystal People Design System" },
      {
        property: "og:description",
        content: "Live, searchable gallery of every Crystal People component, variant and state.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ComponentsPage,
});

function ComponentsPage() {
  const [query, setQuery] = React.useState("");
  const q = query.trim().toLowerCase();
  const matches = q
    ? SECTIONS.filter((s) => s.name.toLowerCase().includes(q) || s.summary.toLowerCase().includes(q))
    : SECTIONS;

  return (
    <ShowcaseShell>
      <PageHeader
        eyebrow="Library"
        title="Components"
        lede="Every component the system exports, live, with each variant and state labelled by the prop that produces it."
      />

      <div className="grid gap-10 border-t border-border pt-10 lg:grid-cols-[200px_1fr] lg:gap-12">
        <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100dvh-8rem)] lg:self-start lg:overflow-y-auto lg:pr-2">
          <div className="relative">
            <Icon
              icon={Search}
              className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search components"
              aria-label="Search components"
              className="pl-8"
            />
          </div>
          <nav aria-label="Components" className="mt-4">
            {matches.length === 0 ? (
              <p className="py-2 text-ui text-muted-foreground">No component matches “{query}”.</p>
            ) : (
              <ul className="flex flex-wrap gap-x-4 lg:flex-col lg:gap-0">
                {matches.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className={cn(
                        "flex h-8 items-center rounded-sm text-ui text-muted-foreground transition-colors hover:text-foreground",
                        focusRing,
                      )}
                    >
                      {s.name}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-col gap-16">
          {matches.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-28">
              <div className="mb-5 max-w-xl">
                <h2 className="font-display text-h2">{s.name}</h2>
                <p className="mt-1 text-ui text-muted-foreground">{s.summary}</p>
              </div>
              <div className="overflow-hidden rounded-lg border border-border bg-card">
                <div className="p-5 md:p-8">{s.demo}</div>
                <CodeSnippet code={s.code} />
              </div>
            </section>
          ))}
        </div>
      </div>
    </ShowcaseShell>
  );
}
