import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// The system's type-scale utilities share the `text-` prefix with colour
// utilities; registering them keeps `text-h1 text-foreground` from collapsing.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: ["display", "h1", "h2", "h3", "h4", "body-lg", "body", "ui", "caption", "overline"],
        },
      ],
      shadow: [{ shadow: ["overlay"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Shared focus treatment: a crisp brand outline, visible on keyboard focus only. */
export const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
