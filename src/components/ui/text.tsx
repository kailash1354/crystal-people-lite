import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const textVariants = cva("", {
  variants: {
    size: {
      lead: "text-body-lg",
      body: "text-body",
      ui: "text-ui",
      caption: "text-caption",
      overline: "text-overline font-medium uppercase",
    },
    tone: {
      default: "text-foreground",
      muted: "text-muted-foreground",
      brand: "text-brand",
      success: "text-success",
      warning: "text-warning",
      destructive: "text-destructive",
    },
  },
  defaultVariants: { size: "body", tone: "default" },
});

type TextTag = "p" | "span" | "div" | "li" | "dt" | "dd" | "figcaption";

export interface TextProps extends React.ComponentProps<"p">, VariantProps<typeof textVariants> {
  /** The element to render. Defaults to a paragraph. */
  as?: TextTag;
}

/**
 * Running text at one of the system's five sizes. `ui` is the default inside
 * dense product surfaces; `body` for reading.
 *
 * @example
 * <Text tone="muted" size="ui">Last updated 12 Nov 2026</Text>
 */
export function Text({ as, size, tone, className, ...props }: TextProps) {
  const Tag = (as ?? "p") as "p";
  return <Tag className={cn(textVariants({ size, tone }), className)} {...props} />;
}
