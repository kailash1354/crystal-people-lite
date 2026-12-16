import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn, focusRing } from "@/lib/utils";

export interface TabsProps extends React.ComponentProps<typeof TabsPrimitive.Root> {}

/**
 * Switches between sibling views of the same object (a person's Overview, Goals, Feedback).
 *
 * @example
 * <Tabs defaultValue="goals">
 *   <TabsList><TabsTrigger value="goals">Goals</TabsTrigger></TabsList>
 *   <TabsContent value="goals">…</TabsContent>
 * </Tabs>
 */
export function Tabs({ className, ...props }: TabsProps) {
  return <TabsPrimitive.Root className={cn("flex flex-col gap-4", className)} {...props} />;
}

export interface TabsListProps extends React.ComponentProps<typeof TabsPrimitive.List> {}
/** The row of tab triggers, underlined by a hairline. */
export function TabsList({ className, ...props }: TabsListProps) {
  return (
    <TabsPrimitive.List
      className={cn("flex items-center gap-5 overflow-x-auto border-b border-border", className)}
      {...props}
    />
  );
}

export interface TabsTriggerProps extends React.ComponentProps<typeof TabsPrimitive.Trigger> {}
/** One tab. The active tab is marked with an ink underline. */
export function TabsTrigger({ className, ...props }: TabsTriggerProps) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "-mb-px inline-flex h-9 shrink-0 items-center gap-1.5 border-b border-transparent text-ui font-medium text-muted-foreground transition-colors",
        "hover:text-foreground data-[state=active]:border-foreground data-[state=active]:text-foreground",
        "disabled:pointer-events-none disabled:opacity-45",
        focusRing,
        className,
      )}
      {...props}
    />
  );
}

export interface TabsContentProps extends React.ComponentProps<typeof TabsPrimitive.Content> {}
/** The panel shown for the active tab. */
export function TabsContent({ className, ...props }: TabsContentProps) {
  return <TabsPrimitive.Content className={cn(focusRing, className)} {...props} />;
}
