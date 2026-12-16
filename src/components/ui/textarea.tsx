import * as React from "react";
import { cn } from "@/lib/utils";
import { controlVariants } from "./input";

export interface TextareaProps extends React.ComponentProps<"textarea"> {}

/**
 * Multi-line text entry for feedback, notes and review comments.
 *
 * @example
 * <Textarea rows={4} placeholder="What went well this quarter?" />
 */
export function Textarea({ className, rows = 4, ...props }: TextareaProps) {
  return (
    <textarea
      rows={rows}
      className={cn(
        controlVariants({ size: "md" }),
        "h-auto min-h-20 resize-y py-2 leading-relaxed",
        className,
      )}
      {...props}
    />
  );
}
