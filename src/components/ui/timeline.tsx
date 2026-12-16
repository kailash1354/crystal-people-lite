import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export interface TimelineProps extends React.ComponentProps<"ol"> {}

/**
 * A vertical sequence of dated entries — monthly check-ins, feedback, a
 * person's history. Newest first reads best. Compose with `TimelineItem`.
 *
 * @example
 * <Timeline>
 *   <TimelineItem title="December 2026" meta="11 Dec">Closed the audit log early.</TimelineItem>
 * </Timeline>
 */
export function Timeline({ className, ...props }: TimelineProps) {
  return <ol className={cn("flex flex-col", className)} {...props} />;
}

export const timelineMarkerVariants = cva(
  "absolute top-1.5 left-0 size-2.5 rounded-full ring-4 ring-background",
  {
    variants: {
      variant: {
        neutral: "bg-border-strong",
        brand: "bg-brand",
        success: "bg-success",
        warning: "bg-warning",
        destructive: "bg-destructive",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export interface TimelineItemProps
  extends Omit<React.ComponentProps<"li">, "title">,
    VariantProps<typeof timelineMarkerVariants> {
  /** The entry's heading, usually its date or period. */
  title: React.ReactNode;
  /** Secondary detail shown beside the title, such as who or when. */
  meta?: React.ReactNode;
}

/** One entry on a Timeline. Use `variant="brand"` to mark the current entry. */
export function TimelineItem({
  title,
  meta,
  variant,
  className,
  children,
  ...props
}: TimelineItemProps) {
  return (
    <li
      className={cn(
        "relative pb-8 pl-7 last:pb-0",
        "before:absolute before:top-3 before:bottom-0 before:left-[4.5px] before:w-px before:bg-border last:before:hidden",
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className={timelineMarkerVariants({ variant })} />
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
        <p className="text-h4 font-semibold">{title}</p>
        {meta ? <p className="text-caption text-muted-foreground">{meta}</p> : null}
      </div>
      {children ? <div className="mt-2 flex flex-col gap-3">{children}</div> : null}
    </li>
  );
}
