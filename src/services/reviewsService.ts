/**
 * Reviews data access.
 *
 * When Supabase is configured and reachable it is the single source of
 * truth for every method (list, submit and update alike) — mixing DB rows
 * (UUID ids) with seed rows (`rev-…` ids) is what caused
 * "That review no longer exists" on save. Without Supabase, seed reviews
 * plus a localStorage overlay are used so the demo still works offline.
 * The duplicate rule is also enforced in the database by
 * `unique (employee_id, month)` — a 23505 maps to `DuplicateReviewError`.
 */
import { COMMENT_MAX, COMMENT_MIN, CURRENT_MONTH, wait } from "./config";
import { SEED_REVIEWS } from "./seed/reviews";
import type { Month, Review, ReviewInput, ReviewPatch } from "./types";
import { supabase } from "./supabaseClient";

export class DuplicateReviewError extends Error {
  readonly existing: Review;
  constructor(existing: Review) {
    super("A review already exists for this employee and month.");
    this.name = "DuplicateReviewError";
    this.existing = existing;
  }
}

export class ReviewLockedError extends Error {
  constructor() {
    super("Only the current month's review can be edited.");
    this.name = "ReviewLockedError";
  }
}

export class ReviewValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReviewValidationError";
  }
}

export interface ReviewsService {
  list(): Promise<Review[]>;
  listForEmployee(employeeId: string): Promise<Review[]>;
  getForMonth(employeeId: string, month: Month): Promise<Review | null>;
  /** Creates a review. Rejects with `DuplicateReviewError` if one exists for the employee and month. */
  submit(input: ReviewInput): Promise<Review>;
  /** Edits a review. Rejects with `ReviewLockedError` unless it belongs to the current month. */
  update(id: string, patch: ReviewPatch): Promise<Review>;
  /** Demo only: discards locally saved reviews and restores the sample data. */
  resetDemoData(): Promise<void>;
}

const STORAGE_KEY = "cp-lite:reviews";

/** Reviews created or edited in this browser, keyed by id. */
let local: Map<string, Review> | null = null;

function loadLocal(): Map<string, Review> {
  if (local) return local;
  local = new Map();
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        for (const item of parsed as Review[]) local.set(item.id, item);
      }
    } catch {
      // Unreadable storage falls back to the sample data.
    }
  }
  return local;
}

function saveLocal() {
  if (typeof window === "undefined" || !local) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...local.values()]));
  } catch {
    // Storage full or blocked: the change still applies for this session.
  }
}

function all(): Review[] {
  const overlay = loadLocal();
  const merged = SEED_REVIEWS.map((seed) => overlay.get(seed.id) ?? seed);
  for (const review of overlay.values()) {
    if (!SEED_REVIEWS.some((seed) => seed.id === review.id)) merged.push(review);
  }
  return merged.sort((a, b) => a.month.localeCompare(b.month));
}

function validate(scoresAndComment: ReviewPatch) {
  for (const key of ["outputQuality", "attendance", "teamwork"] as const) {
    const value = scoresAndComment[key];
    if (!Number.isInteger(value) || value < 1 || value > 5) {
      throw new ReviewValidationError("Every score must be between 1 and 5.");
    }
  }
  const length = scoresAndComment.comment.trim().length;
  if (length < COMMENT_MIN) {
    throw new ReviewValidationError(`The comment needs at least ${COMMENT_MIN} characters.`);
  }
  if (length > COMMENT_MAX) {
    throw new ReviewValidationError(`The comment can be at most ${COMMENT_MAX} characters.`);
  }
}

type ReviewRow = {
  id: string;
  employee_id: string;
  manager_id: string;
  month: string;
  output_quality: Review["outputQuality"];
  attendance: Review["attendance"];
  teamwork: Review["teamwork"];
  comment: string;
  created_at: string;
  updated_at: string | null;
};

const fromRow = (r: ReviewRow): Review => ({
  id: r.id,
  employeeId: r.employee_id,
  managerId: r.manager_id,
  month: r.month,
  outputQuality: r.output_quality,
  attendance: r.attendance,
  teamwork: r.teamwork,
  comment: r.comment,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

/** DB reviews, or `null` when Supabase is unconfigured/unreachable/empty. */
async function dbReviews(): Promise<Review[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from("reviews").select("*").order("month");
  if (error || !data?.length) return null;
  return (data as ReviewRow[]).map(fromRow);
}

/**
 * The one list every method reads from, so ids always match the source
 * that produced them. `fromDb` tells writes where they must land.
 */
async function loadAll(): Promise<{ reviews: Review[]; fromDb: boolean }> {
  const db = await dbReviews().catch(() => null);
  if (db) return { reviews: db, fromDb: true };
  return { reviews: all(), fromDb: false };
}

export const reviewsService: ReviewsService = {
  async list() {
    const { reviews, fromDb } = await loadAll();
    if (!fromDb) await wait();
    return reviews;
  },
  async listForEmployee(employeeId) {
    const { reviews } = await loadAll();
    return reviews.filter((r) => r.employeeId === employeeId);
  },
  async getForMonth(employeeId, month) {
    const { reviews } = await loadAll();
    return reviews.find((r) => r.employeeId === employeeId && r.month === month) ?? null;
  },
  async submit(input) {
    validate(input);
    const { reviews, fromDb } = await loadAll();
    const existing = reviews.find(
      (r) => r.employeeId === input.employeeId && r.month === input.month,
    );
    if (existing) throw new DuplicateReviewError(existing);
    if (fromDb && supabase) {
      const { data, error } = await supabase
        .from("reviews")
        .insert({
          employee_id: input.employeeId,
          manager_id: input.managerId,
          month: input.month,
          output_quality: input.outputQuality,
          attendance: input.attendance,
          teamwork: input.teamwork,
          comment: input.comment.trim(),
        })
        .select()
        .single();
      if (!error && data) return fromRow(data as ReviewRow);
      if (error?.code === "23505") {
        const clash = await reviewsService.getForMonth(input.employeeId, input.month);
        if (clash) throw new DuplicateReviewError(clash);
      }
      // Never silently fall back to local storage here: list() reads the
      // DB, so a local-only review would vanish on the next refresh.
      throw new ReviewValidationError(
        `The review could not be saved to the database${error ? `: ${error.message}` : "."}`,
      );
    }
    await wait();
    const review: Review = {
      ...input,
      comment: input.comment.trim(),
      id: `rev-${input.employeeId.slice(-4)}-${input.month}`,
      createdAt: new Date().toISOString(),
      updatedAt: null,
    };
    loadLocal().set(review.id, review);
    saveLocal();
    return review;
  },
  async update(id, patch) {
    validate(patch);
    const { reviews, fromDb } = await loadAll();
    let current = reviews.find((r) => r.id === id);
    if (!current && fromDb) {
      // A seed-style id (`rev-01-2026-12`) can still arrive from a stale
      // page or localStorage; resolve it to the DB row for the same
      // employee and month instead of failing the save.
      const seed = SEED_REVIEWS.find((r) => r.id === id);
      if (seed) {
        current = reviews.find(
          (r) => r.employeeId === seed.employeeId && r.month === seed.month,
        );
      }
    }
    if (!current) throw new ReviewValidationError("That review no longer exists.");
    if (current.month !== CURRENT_MONTH) throw new ReviewLockedError();
    if (fromDb && supabase) {
      const { data, error } = await supabase
        .from("reviews")
        .update({
          output_quality: patch.outputQuality,
          attendance: patch.attendance,
          teamwork: patch.teamwork,
          comment: patch.comment.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", current.id)
        .select()
        .single();
      if (!error && data) return fromRow(data as ReviewRow);
      throw new ReviewValidationError(
        `The review could not be saved to the database${error ? `: ${error.message}` : "."}`,
      );
    }
    await wait();
    const next: Review = {
      ...current,
      outputQuality: patch.outputQuality,
      attendance: patch.attendance,
      teamwork: patch.teamwork,
      comment: patch.comment.trim(),
      updatedAt: new Date().toISOString(),
    };
    loadLocal().set(next.id, next);
    saveLocal();
    return next;
  },
  async resetDemoData() {
    await wait();
    local = new Map();
    if (typeof window !== "undefined") window.localStorage.removeItem(STORAGE_KEY);
  },
};
