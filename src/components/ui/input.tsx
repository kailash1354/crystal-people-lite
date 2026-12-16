import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const controlVariants = cva(
  [
    "w-full rounded-md border border-input bg-card text-foreground shadow-xs transition-colors",
    "placeholder:text-muted-foreground/80 hover:border-border-strong",
    "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring/25",
    "disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:hover:border-input",
    "aria-invalid:border-destructive aria-invalid:focus-visible:outline-destructive/25",
  ],
  {
    variants: {
      size: {
        sm: "h-7 px-2 text-caption",
        md: "h-8 px-2.5 text-ui",
        lg: "h-10 px-3 text-body",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface InputProps
  extends Omit<React.ComponentProps<"input">, "size">,
    VariantProps<typeof controlVariants> {}

/**
 * Single-line text entry. Pair with `Field` for a label, hint and error message.
 *
 * @example
 * <Input type="email" placeholder="priya.nair@crystalpeople.com" />
 */
export function Input({ className, size, type = "text", ...props }: InputProps) {
  return <input type={type} className={cn(controlVariants({ size }), className)} {...props} />;
}
