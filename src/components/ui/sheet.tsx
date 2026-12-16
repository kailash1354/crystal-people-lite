import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, focusRing } from "@/lib/utils";

export interface SheetProps extends React.ComponentProps<typeof DialogPrimitive.Root> {}

/**
 * A panel that slides in from the edge of the screen — navigation on a
 * phone, or details beside a list. For a short confirmation use `Dialog`.
 *
 * @example
 * <Sheet>
 *   <SheetTrigger asChild><Button variant="ghost" size="icon" aria-label="Open menu">…</Button></SheetTrigger>
 *   <SheetContent side="left"><SheetTitle>Menu</SheetTitle>…</SheetContent>
 * </Sheet>
 */
export function Sheet(props: SheetProps) {
  return <DialogPrimitive.Root {...props} />;
}

export interface SheetTriggerProps extends React.ComponentProps<typeof DialogPrimitive.Trigger> {}
/** Opens the sheet. Use `asChild` with a Button. */
export function SheetTrigger(props: SheetTriggerProps) {
  return <DialogPrimitive.Trigger {...props} />;
}

export interface SheetCloseProps extends React.ComponentProps<typeof DialogPrimitive.Close> {}
/** Closes the sheet. Use `asChild` to wrap a link or button inside it. */
export function SheetClose(props: SheetCloseProps) {
  return <DialogPrimitive.Close {...props} />;
}

export const sheetContentVariants = cva(
  [
    "fixed inset-y-0 z-50 flex w-72 max-w-[85vw] flex-col gap-4 overflow-y-auto border-border bg-popover p-5 text-popover-foreground shadow-overlay",
    "duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out",
  ],
  {
    variants: {
      side: {
        left: "left-0 border-r data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left",
        right:
          "right-0 border-l data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right",
      },
    },
    defaultVariants: { side: "right" },
  },
);

export interface SheetContentProps
  extends React.ComponentProps<typeof DialogPrimitive.Content>,
    VariantProps<typeof sheetContentVariants> {}

/** The sliding panel, with its overlay and a close button. Always include a SheetTitle. */
export function SheetContent({ className, side, children, ...props }: SheetContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foreground/25 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 dark:bg-background/70" />
      <DialogPrimitive.Content className={cn(sheetContentVariants({ side }), className)} {...props}>
        {children}
        <DialogPrimitive.Close
          aria-label="Close"
          className={cn(
            "absolute top-4 right-4 inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
            focusRing,
          )}
        >
          <X strokeWidth={1.5} className="size-4" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export interface SheetTitleProps extends React.ComponentProps<typeof DialogPrimitive.Title> {}
/** Required accessible title of the sheet. */
export function SheetTitle({ className, ...props }: SheetTitleProps) {
  return <DialogPrimitive.Title className={cn("pr-8 text-h4 font-semibold", className)} {...props} />;
}

export interface SheetDescriptionProps
  extends React.ComponentProps<typeof DialogPrimitive.Description> {}
/** Optional supporting sentence under the title. */
export function SheetDescription({ className, ...props }: SheetDescriptionProps) {
  return (
    <DialogPrimitive.Description
      className={cn("text-ui text-muted-foreground", className)}
      {...props}
    />
  );
}
