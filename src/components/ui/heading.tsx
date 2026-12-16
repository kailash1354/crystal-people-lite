import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const headingVariants = cva("text-foreground text-balance", {
  variants: {
    size: {
      display: "font-display text-h1 font-normal md:text-display",
      h1: "font-display text-h2 font-normal md:text-h1",
      h2: "font-display text-h2 font-normal",
      h3: "text-h3 font-semibold",
      h4: "text-h4 font-semibold",
    },
  },
  defaultVariants: { size: "h2" },
});

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "div";

export interface HeadingProps
  extends React.ComponentProps<"h2">,
    VariantProps<typeof headingVariants> {
  /** The semantic element. Chosen for document outline, independent of `size`. */
  as?: HeadingTag;
}

/**
 * Headings. `display`, `h1` and `h2` use the serif display face; `h3` and `h4`
 * use the UI sans. Pick `as` for the outline and `size` for the look.
 *
 * @example
 * <Heading as="h1" size="h1">Performance reviews</Heading>
 */
export function Heading({ as, size, className, ...props }: HeadingProps) {
  const Tag: HeadingTag = as ?? (size === "display" || size == null ? "h2" : size);
  const resolved = size ?? "h2";
  return <Tag className={cn(headingVariants({ size: resolved }), className)} {...props} />;
}
