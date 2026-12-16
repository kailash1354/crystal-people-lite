import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "@/lib/utils";

export interface TooltipProps
  extends Omit<React.ComponentProps<typeof TooltipPrimitive.Content>, "content" | "children"> {
  /** The hint text. Keep it to a few words. */
  content: React.ReactNode;
  /** The element being described — must be focusable (a Button, a link). */
  children: React.ReactElement;
  /** Delay before showing, in milliseconds. */
  delayDuration?: number;
}

/**
 * A short hint on hover or keyboard focus. Required for icon-only buttons;
 * never put essential information in a tooltip.
 *
 * @example
 * <Tooltip content="Send reminder"><Button variant="ghost" size="icon" aria-label="Send reminder"><Bell /></Button></Tooltip>
 */
export function Tooltip({
  content,
  children,
  className,
  sideOffset = 6,
  delayDuration = 200,
  ...props
}: TooltipProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            sideOffset={sideOffset}
            className={cn(
              "z-50 flex items-center gap-1.5 rounded-md bg-primary px-2 py-1 text-caption text-primary-foreground shadow-sm",
              "animate-in fade-in-0 duration-100",
              className,
            )}
            {...props}
          >
            {content}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
