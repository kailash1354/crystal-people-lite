import * as React from "react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** Optional icon element shown above the title. */
  icon?: React.ReactNode;
  /** What is empty, stated plainly. */
  title: React.ReactNode;
  /** Why it is empty and what to do next. */
  description?: React.ReactNode;
  /** Action buttons, passed as children. */
  children?: React.ReactNode;
}

/**
 * Shown when a list or view has nothing in it yet. Says what belongs here and
 * offers the one action that fills it.
 *
 * @example
 * <EmptyState title="No goals yet" description="Goals set this quarter appear here."><Button>Add goal</Button></EmptyState>
 */
export function EmptyState({
  icon,
  title,
  description,
  children,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-start gap-3 rounded-lg border border-dashed border-border-strong px-6 py-8",
        className,
      )}
      {...props}
    >
      {icon ? <div className="text-muted-foreground [&_svg]:size-5">{icon}</div> : null}
      <div className="flex flex-col gap-1">
        <p className="text-h4 font-semibold">{title}</p>
        {description ? (
          <p className="max-w-md text-ui text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2 pt-1">{children}</div> : null}
    </div>
  );
}
