import { describe, expect, it, vi } from "vitest";
import { CURRENT_MONTH, latency } from "../config";
import { MANAGER_ID, SEED_TEAM } from "../seed/people";

/**
 * Regression test for "That review no longer exists" on save: when
 * Supabase is connected, list() returns DB rows with UUID ids, and
 * update()/submit() must operate on those same rows — not on seed data.
 */

const arjun = SEED_TEAM[0]!;
const DB_REVIEW_ID = "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d";

type Row = Record<string, unknown>;
const dbRows: Row[] = [
  {
    id: DB_REVIEW_ID,
    employee_id: arjun.id,
    manager_id: MANAGER_ID,
    month: CURRENT_MONTH,
    output_quality: 5,
    attendance: 5,
    teamwork: 5,
    comment: "Closed the year by landing the audit log ahead of the compliance deadline.",
    created_at: "2026-12-08T09:55:00.000Z",
    updated_at: null,
  },
];

vi.mock("../supabaseClient", () => ({
  supabaseConfigured: true,
  supabase: {
    from: () => ({
      select: () => ({
        order: async () => ({ data: dbRows, error: null }),
      }),
      insert: (row: Row) => ({
        select: () => ({
          single: async () => {
            const created = { ...row, id: "new-db-id", created_at: "2026-12-16T00:00:00.000Z", updated_at: null };
            dbRows.push(created);
            return { data: created, error: null };
          },
        }),
      }),
      update: (patch: Row) => ({
        eq: (_col: string, id: string) => ({
          select: () => ({
            single: async () => {
              const row = dbRows.find((r) => r.id === id);
              if (!row) return { data: null, error: { message: "no rows" } };
              Object.assign(row, patch);
              return { data: row, error: null };
            },
          }),
        }),
      }),
    }),
  },
}));

latency.ms = 0;
const comment = "Delivered the vendor audit a week early and documented every step for finance.";

describe("reviews with Supabase connected", () => {
  it("edits a December review by its database id and persists it", async () => {
    const { reviewsService } = await import("../reviewsService");
    const listed = await reviewsService.list();
    const december = listed.find((r) => r.employeeId === arjun.id && r.month === CURRENT_MONTH);
    expect(december?.id).toBe(DB_REVIEW_ID);

    const updated = await reviewsService.update(december!.id, {
      outputQuality: 4,
      attendance: 5,
      teamwork: 5,
      comment,
    });
    expect(updated.id).toBe(DB_REVIEW_ID);
    expect(updated.outputQuality).toBe(4);
    expect(updated.comment).toBe(comment);
    expect(dbRows[0]?.output_quality).toBe(4);
  });

  it("also resolves a stale seed-style id to the database row", async () => {
    const { reviewsService } = await import("../reviewsService");
    const updated = await reviewsService.update(`rev-01-${CURRENT_MONTH}`, {
      outputQuality: 5,
      attendance: 5,
      teamwork: 5,
      comment,
    });
    expect(updated.id).toBe(DB_REVIEW_ID);
    expect(dbRows[0]?.output_quality).toBe(5);
  });

  it("rejects a duplicate submit against the database rows", async () => {
    const { reviewsService, DuplicateReviewError } = await import("../reviewsService");
    await expect(
      reviewsService.submit({
        employeeId: arjun.id,
        managerId: MANAGER_ID,
        month: CURRENT_MONTH,
        outputQuality: 4,
        attendance: 4,
        teamwork: 4,
        comment,
      }),
    ).rejects.toBeInstanceOf(DuplicateReviewError);
  });
});
