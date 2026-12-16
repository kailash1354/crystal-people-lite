import * as React from "react";
import type { LucideIcon, LucideProps } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const iconVariants = cva("shrink-0", {
  variants: {
    size: { sm: "size-3.5", md: "size-4", lg: "size-5" },
  },
  defaultVariants: { size: "md" },
});

export interface IconProps
  extends Omit<LucideProps, "size" | "ref">,
    VariantProps<typeof iconVariants> {
  /** A glyph from the curated set in `@/components/icons`. */
  icon: LucideIcon;
  /** Accessible name. Omit for decorative icons next to a text label. */
  label?: string;
}

/**
 * Renders a curated icon at the system's fixed sizes and 1.5 stroke. Icons are
 * decorative by default; pass `label` when the icon stands alone.
 *
 * @example
 * <Icon icon={Users} size="sm" />
 */
export function Icon({ icon: Glyph, size, label, className, ...props }: IconProps) {
  return (
    <Glyph
      strokeWidth={1.5}
      className={cn(iconVariants({ size }), className)}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      {...props}
    />
  );
}
