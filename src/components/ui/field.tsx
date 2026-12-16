import * as React from "react";
import { cn } from "@/lib/utils";
import { Label } from "./label";

export interface FieldProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Visible label, wired to the control automatically. */
  label: React.ReactNode;
  /** Supporting text shown under the control. */
  hint?: React.ReactNode;
  /** Error message; when set the control is marked invalid and the hint is replaced. */
  error?: React.ReactNode;
  /** A single form control: Input, Textarea or Select. */
  children: React.ReactElement<{
    id?: string;
    "aria-describedby"?: string;
    "aria-invalid"?: boolean;
  }>;
}

/**
 * Wraps one form control with its label, hint and error, and wires the ids and
 * aria attributes so the three are announced together.
 *
 * @example
 * <Field label="Work email" hint="Used for review reminders.">
 *   <Input type="email" />
 * </Field>
 */
export function Field({ label, hint, error, children, className, ...props }: FieldProps) {
  const autoId = React.useId();
  const id = children.props.id ?? autoId;
  const messageId = `${id}-message`;
  const message = error ?? hint;
  const control = React.cloneElement(children, {
    id,
    ...(message ? { "aria-describedby": messageId } : {}),
    ...(error ? { "aria-invalid": true } : {}),
  });
  return (
    <div className={cn("flex flex-col gap-1.5", className)} {...props}>
      <Label htmlFor={id}>{label}</Label>
      {control}
      {message ? (
        <p
          id={messageId}
          className={cn("text-caption", error ? "text-destructive" : "text-muted-foreground")}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
