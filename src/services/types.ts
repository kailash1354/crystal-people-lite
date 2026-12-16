/**
 * Shared data shapes. These mirror the columns in `supabase/schema.sql`
 * (camelCase here, snake_case there) so a Supabase-backed service only has to
 * map field names.
 */
export type Role = "manager" | "employee";

export const DEPARTMENTS = ["Engineering", "Design", "Sales", "Operations", "HR"] as const;
export type Department = (typeof DEPARTMENTS)[number];

/** A calendar month as `YYYY-MM`. */
export type Month = string;

export type Score = 1 | 2 | 3 | 4 | 5;

export const DIMENSIONS = [
  { key: "outputQuality", label: "Output quality", short: "Output" },
  { key: "attendance", label: "Attendance", short: "Attendance" },
  { key: "teamwork", label: "Teamwork", short: "Teamwork" },
] as const;
export type DimensionKey = (typeof DIMENSIONS)[number]["key"];

export const SCORE_LABELS: Record<Score, string> = {
  1: "Needs improvement",
  2: "Below expectations",
  3: "Meets expectations",
  4: "Exceeds expectations",
  5: "Exceptional",
};

export interface Employee {
  id: string;
  name: string;
  email: string;
  title: string;
  department: Department;
  role: Role;
  /** `null` for the manager. */
  managerId: string | null;
  /** ISO date the person joined. */
  joinedOn: string;
}

export type Scores = Record<DimensionKey, Score>;

export interface Review extends Scores {
  id: string;
  employeeId: string;
  managerId: string;
  month: Month;
  comment: string;
  /** ISO timestamp. */
  createdAt: string;
  /** ISO timestamp of the last edit, if the review was edited. */
  updatedAt: string | null;
}

export interface ReviewInput extends Scores {
  employeeId: string;
  managerId: string;
  month: Month;
  comment: string;
}

export type ReviewPatch = Scores & { comment: string };
