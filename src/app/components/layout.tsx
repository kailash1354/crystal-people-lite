import * as React from "react";
import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";

/** The quiet header every page opens with: overline, serif title, one sentence, actions. */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pb-10">
      <div className="flex max-w-2xl flex-col gap-2.5">
        <Text size="overline" tone="muted">
          {eyebrow}
        </Text>
        <Heading as="h1" size="h1">
          {title}
        </Heading>
        {description ? (
          <Text tone="muted" className="text-pretty">
            {description}
          </Text>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

/** A band of the page, opened by a hairline and a small heading. */
export function Section({
  title,
  description,
  action,
  className,
  children,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-5 border-t border-border pt-6", className)}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="flex flex-col gap-1">
          <Heading as="h2" size="h4">
            {title}
          </Heading>
          {description ? (
            <Text size="ui" tone="muted">
              {description}
            </Text>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
