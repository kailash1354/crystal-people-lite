import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const ratingScaleSegmentVariants = cva(
  [
    "flex w-full cursor-pointer items-center justify-center rounded-md border border-input bg-card font-medium tabular-nums text-foreground shadow-xs transition-colors",
    "hover:border-border-strong hover:bg-accent",
    "data-[filled=true]:border-border-strong data-[filled=true]:bg-secondary",
    "peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-checked:hover:bg-primary",
    "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
    "peer-disabled:cursor-not-allowed peer-disabled:opacity-45",
  ],
  {
    variants: {
      size: { sm: "h-7 text-caption", md: "h-9 text-ui", lg: "h-11 text-body" },
    },
    defaultVariants: { size: "md" },
  },
);

export interface RatingScaleOption {
  value: number;
  /** What this point on the scale means, e.g. "Exceeds expectations". */
  label: string;
}

const DEFAULT_OPTIONS: RatingScaleOption[] = [
  { value: 1, label: "Needs improvement" },
  { value: 2, label: "Below expectations" },
  { value: 3, label: "Meets expectations" },
  { value: 4, label: "Exceeds expectations" },
  { value: 5, label: "Exceptional" },
];

export interface RatingScaleProps
  extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue">,
    VariantProps<typeof ratingScaleSegmentVariants> {
  /** The selected point, or `null` when nothing is chosen yet. */
  value: number | null;
  /** Called with the chosen point. */
  onValueChange: (value: number) => void;
  /** The points on the scale, lowest first. Defaults to a labelled 1–5. */
  options?: RatingScaleOption[];
  /** Shown under the scale until a point is chosen. */
  placeholder?: string;
  /** Radio group name; generated when omitted. */
  name?: string;
  disabled?: boolean;
}

/**
 * A labelled numeric scale for scoring one thing — a review dimension, a
 * pulse question. Each point is a real radio button, so arrow keys move
 * between points; the meaning of the chosen point is written out underneath.
 * Give it an `aria-label` or `aria-labelledby` naming what is being scored.
 *
 * @example
 * <RatingScale aria-label="Teamwork" value={score} onValueChange={setScore} />
 */
export function RatingScale({
  value,
  onValueChange,
  options = DEFAULT_OPTIONS,
  placeholder = "Not scored yet",
  name,
  size,
  disabled = false,
  className,
  ...props
}: RatingScaleProps) {
  const autoName = React.useId();
  const groupName = name ?? autoName;
  const selected = options.find((o) => o.value === value);
  return (
    <div role="radiogroup" className={cn("flex flex-col gap-2", className)} {...props}>
      <div className="flex gap-1.5">
        {options.map((option) => (
          <label key={option.value} className="relative flex-1">
            <input
              type="radio"
              className="peer sr-only"
              name={groupName}
              value={option.value}
              checked={option.value === value}
              disabled={disabled}
              onChange={() => onValueChange(option.value)}
            />
            <span
              aria-hidden="true"
              data-filled={value != null && option.value < value}
              className={ratingScaleSegmentVariants({ size })}
            >
              {option.value}
            </span>
            <span className="sr-only">
              {option.value} — {option.label}
            </span>
          </label>
        ))}
      </div>
      <p aria-live="polite" className="text-caption text-muted-foreground">
        {selected ? (
          <>
            <span className="font-medium text-foreground tabular-nums">{selected.value}</span>
            {" · "}
            {selected.label}
          </>
        ) : (
          placeholder
        )}
      </p>
    </div>
  );
}
