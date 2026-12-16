import * as React from "react";
import { cn } from "@/lib/utils";

export interface SkeletonProps extends React.ComponentProps<"div"> {}

/**
 * A loading placeholder. Size it with utilities to match the content it stands in for.
 *
 * @example
 * <Skeleton className="h-4 w-40" />
 */
export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-sm bg-secondary", className)}
      {...props}
    />
  );
}
