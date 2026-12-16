import * as React from "react";
import { Toaster as Sonner, toast } from "sonner";
import { CheckCircle2, CircleAlert, Info, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ToasterProps extends React.ComponentProps<typeof Sonner> {}

/**
 * The outlet for toast messages. Mount it once, near the root of the app,
 * then call `toast()` from anywhere. Toasts confirm an action that just
 * happened; anything the person must read or act on belongs in a `Callout`.
 *
 * @example
 * <Toaster />
 * toast.success("Review submitted", { description: "Sneha Iyer · December 2026" });
 */
export function Toaster({ className, toastOptions, ...props }: ToasterProps) {
  return (
    <Sonner
      position="bottom-right"
      gap={8}
      className={cn("font-sans", className)}
      icons={{
        success: <CheckCircle2 strokeWidth={1.5} className="size-4 text-success" />,
        error: <CircleAlert strokeWidth={1.5} className="size-4 text-destructive" />,
        warning: <TriangleAlert strokeWidth={1.5} className="size-4 text-warning" />,
        info: <Info strokeWidth={1.5} className="size-4 text-brand" />,
      }}
      toastOptions={{
        unstyled: true,
        ...toastOptions,
        classNames: {
          toast:
            "flex w-(--width) items-start gap-3 rounded-lg border border-border bg-popover p-4 text-popover-foreground shadow-overlay",
          icon: "mt-px shrink-0",
          content: "flex min-w-0 flex-1 flex-col gap-0.5",
          title: "text-ui font-medium",
          description: "text-caption text-muted-foreground",
          actionButton:
            "h-7 shrink-0 self-center rounded-md border border-border-strong bg-card px-2.5 text-caption font-medium text-foreground transition-colors hover:bg-accent",
          cancelButton:
            "h-7 shrink-0 self-center rounded-md px-2.5 text-caption font-medium text-muted-foreground transition-colors hover:bg-accent",
          ...toastOptions?.classNames,
        },
      }}
      {...props}
    />
  );
}

export { toast };
