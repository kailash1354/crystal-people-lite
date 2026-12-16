import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const cardVariants = cva("rounded-lg text-card-foreground", {
  variants: {
    variant: {
      outline: "border border-border bg-card",
      muted: "bg-muted",
      plain: "",
    },
  },
  defaultVariants: { variant: "outline" },
});

export interface CardProps extends React.ComponentProps<"div">, VariantProps<typeof cardVariants> {}

/**
 * A bounded surface that groups related content. Cards are flat: a hairline
 * border, never a shadow. Compose with CardHeader, CardContent and CardFooter.
 *
 * @example
 * <Card><CardHeader><CardTitle>Goals</CardTitle></CardHeader><CardContent>…</CardContent></Card>
 */
export function Card({ className, variant, ...props }: CardProps) {
  return <div className={cn(cardVariants({ variant }), className)} {...props} />;
}

export interface CardHeaderProps extends React.ComponentProps<"div"> {}
/** Title area of a Card. Place actions as a trailing child. */
export function CardHeader({ className, ...props }: CardHeaderProps) {
  return <div className={cn("flex flex-col gap-1 p-5 pb-0", className)} {...props} />;
}

export interface CardTitleProps extends React.ComponentProps<"h3"> {}
/** Card heading, rendered as an h3. */
export function CardTitle({ className, ...props }: CardTitleProps) {
  return <h3 className={cn("text-h4 font-semibold", className)} {...props} />;
}

export interface CardDescriptionProps extends React.ComponentProps<"p"> {}
/** One line of supporting text under a CardTitle. */
export function CardDescription({ className, ...props }: CardDescriptionProps) {
  return <p className={cn("text-ui text-muted-foreground", className)} {...props} />;
}

export interface CardContentProps extends React.ComponentProps<"div"> {}
/** Main body of a Card. */
export function CardContent({ className, ...props }: CardContentProps) {
  return <div className={cn("p-5", className)} {...props} />;
}

export interface CardFooterProps extends React.ComponentProps<"div"> {}
/** Bottom row of a Card, separated by a hairline — for actions or meta. */
export function CardFooter({ className, ...props }: CardFooterProps) {
  return (
    <div
      className={cn("flex items-center gap-2 border-t border-border px-5 py-3", className)}
      {...props}
    />
  );
}
