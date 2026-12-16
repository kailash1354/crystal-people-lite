import type { Month } from "./types";

/**
 * The demo is anchored to one month so the sample data always lines up.
 * When a real backend is connected, derive this from today's date instead.
 */
export const CURRENT_MONTH: Month = "2026-12";

/** The six months the sample history covers, oldest first. */
export const HISTORY_MONTHS: Month[] = [
  "2026-07",
  "2026-08",
  "2026-09",
  "2026-10",
  "2026-11",
  "2026-12",
];

export const COMMENT_MIN = 40;
export const COMMENT_MAX = 600;

/** Simulated network delay for the mock services. Tests set this to 0. */
export const latency = { ms: 350 };

export function wait(ms: number = latency.ms): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-12" → "December 2026" (or "Dec" / "Dec 2026" for the short styles). */
export function formatMonth(month: Month, style: "long" | "short" | "name" | "tick" = "long") {
  const [year = "", m = "1"] = month.split("-");
  const name = MONTH_NAMES[Number(m) - 1] ?? month;
  if (style === "name") return name;
  if (style === "tick") return name.slice(0, 3);
  if (style === "short") return `${name.slice(0, 3)} ${year}`;
  return `${name} ${year}`;
}

/** "2026-12-11T10:30:00.000Z" → "11 Dec 2026". Fixed format, no locale drift. */
export function formatDate(iso: string) {
  const [date = ""] = iso.split("T");
  const [year = "", m = "1", day = "1"] = date.split("-");
  const name = MONTH_NAMES[Number(m) - 1] ?? "";
  return `${Number(day)} ${name.slice(0, 3)} ${year}`;
}
