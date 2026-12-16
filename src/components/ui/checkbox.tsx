import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check, Minus } from "lucide-react";
import { cn, focusRing } from "@/lib/utils";

export interface CheckboxProps extends React.ComponentProps<typeof CheckboxPrimitive.Root> {}

/**
 * A binary or indeterminate choice. Always pair with a `Label` (or `aria-label`).
 *
 * @example
 * <Checkbox id="notify" defaultChecked /> <Label htmlFor="notify">Notify managers</Label>
 */
export function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        "group peer inline-flex size-4 shrink-0 items-center justify-center rounded-sm border border-border-strong bg-card shadow-xs transition-colors",
        "hover:border-muted-foreground data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
        "data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground",
        "disabled:cursor-not-allowed disabled:opacity-45",
        focusRing,
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center">
        <Check strokeWidth={2.5} className="size-3 group-data-[state=indeterminate]:hidden" />
        <Minus strokeWidth={2.5} className="hidden size-3 group-data-[state=indeterminate]:block" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
