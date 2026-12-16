import * as React from "react";
import * as MenuPrimitive from "@radix-ui/react-dropdown-menu";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export interface DropdownMenuProps extends React.ComponentProps<typeof MenuPrimitive.Root> {}

/**
 * A menu of actions for one object, opened from a button.
 *
 * @example
 * <DropdownMenu>
 *   <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label="Row actions">…</Button></DropdownMenuTrigger>
 *   <DropdownMenuContent align="end">
 *     <DropdownMenuItem>Send reminder</DropdownMenuItem>
 *   </DropdownMenuContent>
 * </DropdownMenu>
 */
export function DropdownMenu(props: DropdownMenuProps) {
  return <MenuPrimitive.Root {...props} />;
}

export interface DropdownMenuTriggerProps
  extends React.ComponentProps<typeof MenuPrimitive.Trigger> {}
/** Opens the menu. Use `asChild` with a Button. */
export function DropdownMenuTrigger(props: DropdownMenuTriggerProps) {
  return <MenuPrimitive.Trigger {...props} />;
}

export interface DropdownMenuContentProps
  extends React.ComponentProps<typeof MenuPrimitive.Content> {}
/** The floating menu surface. */
export function DropdownMenuContent({
  className,
  sideOffset = 6,
  ...props
}: DropdownMenuContentProps) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Content
        sideOffset={sideOffset}
        className={cn(
          "z-50 min-w-44 overflow-hidden rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-overlay",
          "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 duration-100",
          className,
        )}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}

export const dropdownMenuItemVariants = cva(
  [
    "flex h-8 cursor-default items-center gap-2 rounded-md px-2 text-ui outline-none select-none",
    "data-[disabled]:pointer-events-none data-[disabled]:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default: "data-[highlighted]:bg-accent [&_svg]:text-muted-foreground",
        destructive: "text-destructive data-[highlighted]:bg-destructive-subtle",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface DropdownMenuItemProps
  extends React.ComponentProps<typeof MenuPrimitive.Item>,
    VariantProps<typeof dropdownMenuItemVariants> {}
/** One action. Use `variant="destructive"` for irreversible actions, placed last. */
export function DropdownMenuItem({ className, variant, ...props }: DropdownMenuItemProps) {
  return (
    <MenuPrimitive.Item className={cn(dropdownMenuItemVariants({ variant }), className)} {...props} />
  );
}

export interface DropdownMenuLabelProps extends React.ComponentProps<typeof MenuPrimitive.Label> {}
/** A small heading for a group of items. */
export function DropdownMenuLabel({ className, ...props }: DropdownMenuLabelProps) {
  return (
    <MenuPrimitive.Label
      className={cn("px-2 pt-1.5 pb-1 text-caption text-muted-foreground", className)}
      {...props}
    />
  );
}

export interface DropdownMenuSeparatorProps
  extends React.ComponentProps<typeof MenuPrimitive.Separator> {}
/** A hairline between groups of items. */
export function DropdownMenuSeparator({ className, ...props }: DropdownMenuSeparatorProps) {
  return <MenuPrimitive.Separator className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />;
}

export interface DropdownMenuShortcutProps extends React.ComponentProps<"span"> {}
/** Trailing shortcut hint inside an item. */
export function DropdownMenuShortcut({ className, ...props }: DropdownMenuShortcutProps) {
  return (
    <span className={cn("ml-auto pl-4 text-caption text-muted-foreground", className)} {...props} />
  );
}
