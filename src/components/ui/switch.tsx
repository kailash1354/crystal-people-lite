import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn, focusRing } from "@/lib/utils";

export interface SwitchProps extends React.ComponentProps<typeof SwitchPrimitive.Root> {}

/**
 * An instant on/off setting that takes effect without a save step.
 *
 * @example
 * <Switch id="anon" /> <Label htmlFor="anon">Anonymous peer feedback</Label>
 */
export function Switch({ className, ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        "peer inline-flex h-[18px] w-8 shrink-0 items-center rounded-full bg-border-strong p-0.5 transition-colors",
        "data-[state=checked]:bg-brand disabled:cursor-not-allowed disabled:opacity-45",
        focusRing,
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="block size-3.5 rounded-full bg-card shadow-sm transition-transform data-[state=checked]:translate-x-3.5" />
    </SwitchPrimitive.Root>
  );
}
