import * as React from "react";
import { cn } from "@/lib/utils";

export interface KbdProps extends React.ComponentProps<"kbd"> {}

/**
 * A keyboard key, for shortcut hints in menus and tooltips.
 *
 * @example
 * <Kbd>⌘</Kbd><Kbd>K</Kbd>
 */
export function Kbd({ className, ...props }: KbdProps) {
  return (
    <kbd
      className={cn(
        "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-sm border border-border bg-muted px-1 font-sans text-overline font-medium tracking-normal text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}
