/**
 * Reviews data access — MOCK implementation.
 *
 * Seed reviews live in `seed/reviews.ts`; anything the manager submits or
 * edits is kept in the browser's localStorage so it survives a refresh.
 *
 * To connect Supabase, keep the `ReviewsService` interface and replace the
 * bodies with queries against the `reviews` table. The duplicate rule is
 * also enforced in the database by `unique (employee_id, month)` — map that
 * constraint violation (code 23505) to `DuplicateReviewError`.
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

async function dbReviews(): Promise<Review[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from("reviews").select("*").order("month");
  if (error || !data?.length) return null;
  return data.map((r: any) => ({ id: r.id, employeeId: r.employee_id, managerId: r.manager_id, month: r.month, outputQuality: r.output_quality, attendance: r.attendance, teamwork: r.teamwork, comment: r.comment, createdAt: r.created_at, updatedAt: r.updated_at }));
}
export const reviewsService: ReviewsService = {
  async list() {
    const db = await dbReviews().catch(() => null);
    if (db) return db;
    await wait();
    return all();
  },
  async listForEmployee(employeeId) {
    await wait();
    return all().filter((r) => r.employeeId === employeeId);
  },
  async getForMonth(employeeId, month) {
    await wait();
    return all().find((r) => r.employeeId === employeeId && r.month === month) ?? null;
  },
  async submit(input) {
    await wait();
    validate(input);
    const existing = all().find(
      (r) => r.employeeId === input.employeeId && r.month === input.month,
    );
    if (existing) throw new DuplicateReviewError(existing);
    if (supabase) {
      const { data, error } = await supabase.from("reviews").insert({ employee_id: input.employeeId, manager_id: input.managerId, month: input.month, output_quality: input.outputQuality, attendance: input.attendance, teamwork: input.teamwork, comment: input.comment.trim() }).select().single();
      if (!error && data) return { id: data.id, employeeId: data.employee_id, managerId: data.manager_id, month: data.month, outputQuality: data.output_quality, attendance: data.attendance, teamwork: data.teamwork, comment: data.comment, createdAt: data.created_at, updatedAt: data.updated_at };
      if (error?.code === "23505") throw new DuplicateReviewError(existing ?? all()[0]!);
      // fall through to local demo storage on other errors
    }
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
    await wait();
    validate(patch);
    const current = all().find((r) => r.id === id);
    if (!current) throw new ReviewValidationError("That review no longer exists.");
    if (current.month !== CURRENT_MONTH) throw new ReviewLockedError();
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
