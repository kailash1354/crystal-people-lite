import * as React from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const trendVariants = cva("inline-flex items-center gap-0.5 font-medium tabular-nums whitespace-nowrap", {
  variants: {
    direction: {
      up: "text-success",
      down: "text-destructive",
      flat: "text-muted-foreground",
    },
    size: {
      sm: "text-caption [&_svg]:size-3.5",
      md: "text-ui [&_svg]:size-4",
    },
  },
  defaultVariants: { direction: "flat", size: "sm" },
});

const GLYPHS = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus } as const;
const SPOKEN = { up: "Up", down: "Down", flat: "No change" } as const;

export interface TrendProps
  extends React.ComponentProps<"span">,
    VariantProps<typeof trendVariants> {}

/**
 * The direction of a change, as an arrow plus the amount. The direction is
 * also announced in words, so it never relies on colour or the arrow alone.
 * Pass the formatted amount as children.
 *
 * @example
 * <Trend direction="up">+0.4</Trend>
 */
export function Trend({ direction, size, className, children, ...props }: TrendProps) {
  const resolved = direction ?? "flat";
  const Glyph = GLYPHS[resolved];
  return (
    <span className={cn(trendVariants({ direction: resolved, size }), className)} {...props}>
      <Glyph aria-hidden="true" strokeWidth={1.5} />
      <span className="sr-only">{SPOKEN[resolved]}</span>
      {children}
    </span>
  );
}
