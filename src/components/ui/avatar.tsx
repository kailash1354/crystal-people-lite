import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const avatarVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-medium select-none",
  {
    variants: {
      size: {
        xs: "size-5 text-[0.5625rem]",
        sm: "size-6 text-overline tracking-normal",
        md: "size-8 text-caption",
        lg: "size-10 text-ui",
        xl: "size-14 text-h3",
      },
      tone: {
        neutral: "bg-secondary text-secondary-foreground",
        brand: "bg-brand-subtle text-brand-subtle-foreground",
        accent: "bg-brand text-brand-foreground",
        ink: "bg-primary text-primary-foreground",
        outline: "border border-border-strong bg-card text-foreground",
      },
    },
    defaultVariants: { size: "md", tone: "neutral" },
  },
);

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

export interface AvatarProps
  extends Omit<React.ComponentProps<typeof AvatarPrimitive.Root>, "children">,
    VariantProps<typeof avatarVariants> {
  /** The person's full name — used for initials and the accessible label. */
  name: string;
  /** Optional photo URL; initials show while it loads or if it fails. */
  src?: string;
}

/**
 * A person, shown as a photo or their initials. `tone` tells people apart in a
 * list using steps of ink and the one accent — never a second hue.
 *
 * @example
 * <Avatar name="Priya Nair" size="sm" />
 */
export function Avatar({ name, src, size, tone, className, ...props }: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      className={cn(avatarVariants({ size, tone }), className)}
      title={name}
      {...props}
    >
      {src ? (
        <AvatarPrimitive.Image src={src} alt={name} className="size-full object-cover" />
      ) : null}
      <AvatarPrimitive.Fallback aria-label={name} role="img">
        {initialsOf(name)}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}

export interface AvatarGroupProps extends React.ComponentProps<"div"> {}

/**
 * Overlaps a short row of `Avatar`s — reviewers, attendees, a team.
 *
 * @example
 * <AvatarGroup><Avatar name="Priya Nair" /><Avatar name="Tomás Ortega" /></AvatarGroup>
 */
export function AvatarGroup({ className, ...props }: AvatarGroupProps) {
  return (
    <div
      className={cn("flex items-center -space-x-1 *:ring-2 *:ring-background", className)}
      {...props}
    />
  );
}
