import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { Band, PageHeader, ShowcaseShell, Token } from "@/showcase/shell";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import * as icons from "@/components/icons";

export const Route = createFileRoute("/design-system/iconography")({
  head: () => ({
    meta: [
      { title: "Iconography — Crystal People Design System" },
      {
        name: "description",
        content:
          "The curated Crystal People icon set: 51 line icons at a single stroke weight and three fixed sizes, searchable by name.",
      },
      { property: "og:title", content: "Iconography — Crystal People Design System" },
      {
        property: "og:description",
        content: "A curated, searchable set of line icons at one stroke weight.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: IconographyPage,
});

const ALL = Object.entries(icons as unknown as Record<string, LucideIcon>).sort(([a], [b]) =>
  a.localeCompare(b),
);

function IconographyPage() {
  const [query, setQuery] = React.useState("");
  const q = query.trim().toLowerCase();
  const visible = q ? ALL.filter(([name]) => name.toLowerCase().includes(q)) : ALL;

  return (
    <ShowcaseShell>
      <PageHeader
        eyebrow="Foundations"
        title="Iconography"
        lede="Icons support a label; they rarely replace one. The set is a deliberate subset of Lucide, drawn at a single 1.5 stroke."
      />

      <Band title="Sizes" note="Three sizes, set with the Icon component.">
        <div className="flex flex-wrap items-end gap-10">
          {(["sm", "md", "lg"] as const).map((size) => (
            <div key={size} className="flex flex-col items-start gap-3">
              <Icon icon={icons.Users} size={size} />
              <div className="flex flex-col gap-0.5">
                <span className="text-caption text-muted-foreground">
                  {{ sm: "Small · dense rows, badges", md: "Medium · buttons, menus", lg: "Large · empty states" }[size]}
                </span>
                <Token>{`<Icon icon={Users} size="${size}" />`}</Token>
              </div>
            </div>
          ))}
        </div>
      </Band>

      <Band title="Library" note={`${ALL.length} icons. Import by name from the icon set.`}>
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <div className="relative w-full max-w-xs">
            <Icon
              icon={icons.Search}
              className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search icons by name"
              aria-label="Search icons by name"
              className="pl-8"
            />
          </div>
          <span className="text-caption text-muted-foreground tabular-nums" aria-live="polite">
            {visible.length} of {ALL.length}
          </span>
        </div>

        {visible.length === 0 ? (
          <p className="border-t border-border py-8 text-ui text-muted-foreground">
            No icon named “{query}”. The set is curated — add a glyph to the icon set before
            using it.
          </p>
        ) : (
          <ul className="grid grid-cols-2 border-t border-l border-border sm:grid-cols-4 lg:grid-cols-6">
            {visible.map(([name, glyph]) => (
              <li
                key={name}
                className="flex flex-col items-start gap-4 border-r border-b border-border p-4"
              >
                <Icon icon={glyph} size="lg" />
                <Token className="break-all">{name}</Token>
              </li>
            ))}
          </ul>
        )}
      </Band>
    </ShowcaseShell>
  );
}
