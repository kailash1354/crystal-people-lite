import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, focusRing } from "@/lib/utils";

export interface DialogProps extends React.ComponentProps<typeof DialogPrimitive.Root> {}

/**
 * A modal for a short, focused task or a confirmation. Not for long forms — use a page.
 *
 * @example
 * <Dialog>
 *   <DialogTrigger asChild><Button>Launch cycle</Button></DialogTrigger>
 *   <DialogContent>
 *     <DialogHeader><DialogTitle>Launch H2 reviews?</DialogTitle></DialogHeader>
 *     <DialogFooter><DialogClose asChild><Button variant="secondary">Cancel</Button></DialogClose></DialogFooter>
 *   </DialogContent>
 * </Dialog>
 */
export function Dialog(props: DialogProps) {
  return <DialogPrimitive.Root {...props} />;
}

export interface DialogTriggerProps extends React.ComponentProps<typeof DialogPrimitive.Trigger> {}
/** Opens the dialog. Use `asChild` with a Button. */
export function DialogTrigger(props: DialogTriggerProps) {
  return <DialogPrimitive.Trigger {...props} />;
}

export interface DialogCloseProps extends React.ComponentProps<typeof DialogPrimitive.Close> {}
/** Closes the dialog. Use `asChild` with a Button. */
export function DialogClose(props: DialogCloseProps) {
  return <DialogPrimitive.Close {...props} />;
}

export const dialogContentVariants = cva(
  [
    "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-5 overflow-y-auto",
    "rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-overlay",
    "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 duration-150",
  ],
  {
    variants: { size: { sm: "max-w-sm", md: "max-w-md", lg: "max-w-xl" } },
    defaultVariants: { size: "md" },
  },
);

export interface DialogContentProps
  extends React.ComponentProps<typeof DialogPrimitive.Content>,
    VariantProps<typeof dialogContentVariants> {}

/** The dialog panel, with its overlay and a close button. */
export function DialogContent({ className, size, children, ...props }: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foreground/25 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 dark:bg-background/70" />
      <DialogPrimitive.Content className={cn(dialogContentVariants({ size }), className)} {...props}>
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

export interface DialogHeaderProps extends React.ComponentProps<"div"> {}
/** Holds the DialogTitle and DialogDescription. */
export function DialogHeader({ className, ...props }: DialogHeaderProps) {
  return <div className={cn("flex flex-col gap-1.5 pr-8", className)} {...props} />;
}

export interface DialogTitleProps extends React.ComponentProps<typeof DialogPrimitive.Title> {}
/** Required accessible title of the dialog. */
export function DialogTitle({ className, ...props }: DialogTitleProps) {
  return <DialogPrimitive.Title className={cn("text-h3 font-semibold", className)} {...props} />;
}

export interface DialogDescriptionProps
  extends React.ComponentProps<typeof DialogPrimitive.Description> {}
/** Supporting sentence explaining the consequence of the action. */
export function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  return (
    <DialogPrimitive.Description
      className={cn("text-ui text-muted-foreground", className)}
      {...props}
    />
  );
}

export interface DialogFooterProps extends React.ComponentProps<"div"> {}
/** Right-aligned action row; the confirming action comes last. */
export function DialogFooter({ className, ...props }: DialogFooterProps) {
  return (
    <div
      className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}
