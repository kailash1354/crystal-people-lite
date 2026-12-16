import { beforeEach, describe, expect, it } from "vitest";
import { CURRENT_MONTH, latency } from "../config";
import { employeesService } from "../employeesService";
import {
  DuplicateReviewError,
  ReviewLockedError,
  ReviewValidationError,
  reviewsService,
} from "../reviewsService";
import { MANAGER_ID } from "../seed/people";

latency.ms = 0;

const comment = "Delivered the vendor audit a week early and documented every step for finance.";

async function person(name: string) {
  const team = await employeesService.listTeam();
  const match = team.find((e) => e.name === name);
  if (!match) throw new Error(`No seed employee called ${name}`);
  return match;
}

describe("sample data", () => {
  it("has 20 employees and one manager", async () => {
    expect(await employeesService.listTeam()).toHaveLength(20);
    expect((await employeesService.getById(MANAGER_ID))?.role).toBe("manager");
  });

  it("has 12 of 20 December reviews submitted", async () => {
    const reviews = await reviewsService.list();
    expect(reviews.filter((r) => r.month === CURRENT_MONTH)).toHaveLength(12);
    expect(reviews.every((r) => [r.outputQuality, r.attendance, r.teamwork].every((s) => s >= 1 && s <= 5))).toBe(true);
  });
});

describe("one review per employee per month", () => {
  beforeEach(() => reviewsService.resetDemoData());

  it("rejects a second review for the same employee and month", async () => {
    const arjun = await person("Arjun Mehta"); // already reviewed for December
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

  it("accepts the first review for a pending employee, then rejects a repeat", async () => {
    const sneha = await person("Sneha Iyer"); // pending for December
    const input = {
      employeeId: sneha.id,
      managerId: MANAGER_ID,
      month: CURRENT_MONTH,
      outputQuality: 4,
      attendance: 5,
      teamwork: 4,
      comment,
    } as const;
    const created = await reviewsService.submit(input);
    expect(created.month).toBe(CURRENT_MONTH);
    expect(await reviewsService.getForMonth(sneha.id, CURRENT_MONTH)).toEqual(created);
    await expect(reviewsService.submit(input)).rejects.toBeInstanceOf(DuplicateReviewError);
  });
});

describe("editing", () => {
  beforeEach(() => reviewsService.resetDemoData());

  it("allows editing the current month's review", async () => {
    const arjun = await person("Arjun Mehta");
    const current = await reviewsService.getForMonth(arjun.id, CURRENT_MONTH);
    if (!current) throw new Error("expected a December review");
    const updated = await reviewsService.update(current.id, {
      outputQuality: 4,
      attendance: 5,
      teamwork: 5,
      comment,
    });
    expect(updated.outputQuality).toBe(4);
    expect(updated.comment).toBe(comment);
    expect(updated.updatedAt).not.toBeNull();
  });

  it("refuses to edit an earlier month", async () => {
    const arjun = await person("Arjun Mehta");
    const november = await reviewsService.getForMonth(arjun.id, "2026-11");
    if (!november) throw new Error("expected a November review");
    await expect(
      reviewsService.update(november.id, { outputQuality: 1, attendance: 1, teamwork: 1, comment }),
    ).rejects.toBeInstanceOf(ReviewLockedError);
  });

  it("requires a comment of at least 40 characters and at most 600", async () => {
    const sneha = await person("Sneha Iyer");
    const base = {
      employeeId: sneha.id,
      managerId: MANAGER_ID,
      month: CURRENT_MONTH,
      outputQuality: 4,
      attendance: 4,
      teamwork: 4,
    } as const;
    await expect(reviewsService.submit({ ...base, comment: "Good job." })).rejects.toBeInstanceOf(
      ReviewValidationError,
    );
    await expect(
      reviewsService.submit({ ...base, comment: "x".repeat(601) }),
    ).rejects.toBeInstanceOf(ReviewValidationError);
  });
});
