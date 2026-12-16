import * as React from "react";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import { Sparkles } from "@/components/icons";

/** Reveals text a few words at a time, the way a model's reply arrives. */
export function useTypewriter(text: string, enabled = true) {
  const words = React.useMemo(() => text.split(" "), [text]);
  const [count, setCount] = React.useState(enabled ? 0 : words.length);
  React.useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!enabled || reduce) {
      setCount(words.length);
      return;
    }
    setCount(0);
    const timer = window.setInterval(() => {
      setCount((c) => {
        if (c >= words.length) {
          window.clearInterval(timer);
          return c;
        }
        return c + 2;
      });
    }, 40);
    return () => window.clearInterval(timer);
  }, [words, enabled]);
  return { shown: words.slice(0, count).join(" "), done: count >= words.length };
}

export function Typed({ text }: { text: string }) {
  const { shown, done } = useTypewriter(text);
  return (
    <>
      <span aria-hidden={!done}>{shown}</span>
      {done ? null : <span className="sr-only">{text}</span>}
    </>
  );
}

/** The loading state for anything the coach writes: a label and pulsing lines. */
export function CoachWriting({ label }: { label: string }) {
  return (
    <div role="status" className="flex flex-col gap-3">
      <Text size="caption" tone="muted" className="flex items-center gap-2">
        <span className="flex gap-1" aria-hidden="true">
          <span className="size-1 animate-pulse rounded-full bg-brand" />
          <span className="size-1 animate-pulse rounded-full bg-brand [animation-delay:200ms]" />
          <span className="size-1 animate-pulse rounded-full bg-brand [animation-delay:400ms]" />
        </span>
        {label}
      </Text>
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-11/12" />
      <Skeleton className="h-3 w-3/5" />
    </div>
  );
}

/** The frame shared by the AI Team Insight and AI Monthly Insight cards. */
export function InsightCard({
  title,
  source,
  children,
}: {
  title: string;
  source: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="flex flex-col gap-5 p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-overline font-medium text-brand uppercase">
          <Icon icon={Sparkles} size="sm" />
          {title}
        </p>
        <Text size="caption" tone="muted">
          {source}
        </Text>
      </div>
      {children}
    </Card>
  );
}
