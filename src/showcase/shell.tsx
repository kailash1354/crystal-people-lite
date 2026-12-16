import * as React from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Moon, Sun, Check, Copy } from "@/components/icons";
import { cn, focusRing } from "@/lib/utils";
import { useTheme } from "@/app/use-theme";

const NAV = [
  { to: "/design-system", label: "Overview" },
  { to: "/design-system/colors", label: "Colors" },
  { to: "/design-system/typography", label: "Typography" },
  { to: "/design-system/iconography", label: "Iconography" },
  { to: "/design-system/components", label: "Components" },
] as const;

export function ShowcaseShell({ children }: { children: React.ReactNode }) {
  const { dark, toggle } = useTheme();
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-5 md:px-10">
          <Link to="/design-system" className={cn("flex shrink-0 items-baseline gap-2 rounded-sm", focusRing)}>
            <span className="font-display text-h3 font-normal">Crystal People</span>
            <span className="hidden text-caption text-muted-foreground sm:inline">
              Design System
            </span>
          </Link>
          <nav aria-label="Showcase" className="ml-auto hidden items-center gap-5 md:flex">
            <NavLinks />
          </nav>
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto md:ml-0"
            onClick={toggle}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
          >
            <Icon icon={dark ? Sun : Moon} />
          </Button>
        </div>
        <nav
          aria-label="Showcase"
          className="flex items-center gap-5 overflow-x-auto border-t border-border px-5 md:hidden"
        >
          <NavLinks />
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-5 pt-12 pb-24 md:px-10 md:pt-20">{children}</main>
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-6 text-caption text-muted-foreground md:px-10">
          <span>Crystal People Design System · v0.1</span>
          <span>Built entirely from its own tokens and components.</span>
        </div>
      </footer>
    </div>
  );
}

function NavLinks() {
  return (
    <>
      {NAV.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          activeOptions={{ exact: true }}
          className={cn(
            "inline-flex h-10 shrink-0 items-center border-b border-transparent text-ui text-muted-foreground transition-colors hover:text-foreground md:h-14",
            focusRing,
          )}
          activeProps={{ className: "border-foreground text-foreground font-medium" }}
        >
          {item.label}
        </Link>
      ))}
    </>
  );
}

export function PageHeader({
  eyebrow,
  title,
  lede,
}: {
  eyebrow: string;
  title: string;
  lede: string;
}) {
  return (
    <div className="mb-14 max-w-2xl md:mb-20">
      <p className="mb-4 text-overline font-medium text-muted-foreground uppercase">{eyebrow}</p>
      <h1 className="font-display text-h1 text-balance md:text-display">{title}</h1>
      <p className="mt-5 text-body-lg text-pretty text-muted-foreground">{lede}</p>
    </div>
  );
}

/** A titled band separated by a hairline: label column on the left, content on the right. */
export function Band({
  title,
  note,
  children,
  id,
}: {
  title: string;
  note?: string;
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <section
      id={id}
      className="grid scroll-mt-28 gap-6 border-t border-border py-10 md:grid-cols-[200px_1fr] md:gap-10 md:py-12"
    >
      <div>
        <h2 className="text-h4 font-semibold">{title}</h2>
        {note ? <p className="mt-1.5 text-ui text-muted-foreground">{note}</p> : null}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** Token / import name under a specimen. One quiet style everywhere. */
export function Token({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <code className={cn("font-mono text-overline tracking-normal text-muted-foreground", className)}>
      {children}
    </code>
  );
}

export function CodeSnippet({ code }: { code: string }) {
  const [copied, setCopied] = React.useState(false);
  const copy = () => {
    void navigator.clipboard?.writeText(code).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    });
  };
  return (
    <details className="group border-t border-border">
      <summary
        className={cn(
          "flex h-9 cursor-pointer list-none items-center gap-1.5 px-4 text-caption text-muted-foreground select-none hover:text-foreground [&::-webkit-details-marker]:hidden",
          focusRing,
        )}
      >
        <span className="group-open:hidden">Show code</span>
        <span className="hidden group-open:inline">Hide code</span>
      </summary>
      <div className="relative border-t border-border bg-muted">
        <pre className="overflow-x-auto p-4 pr-12 font-mono text-caption leading-relaxed text-foreground">
          <code>{code}</code>
        </pre>
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2"
          onClick={copy}
          aria-label={copied ? "Copied" : "Copy code"}
        >
          <Icon icon={copied ? Check : Copy} size="sm" />
        </Button>
      </div>
    </details>
  );
}
