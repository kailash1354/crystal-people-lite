import { describe, expect, it } from "vitest";
import { canAccess, homeFor } from "../../app/access";
import { CURRENT_MONTH } from "../config";
import { directionOf, overall, summariseTeam, trendDelta } from "../scoring";
import { SEED_TEAM } from "../seed/people";
import { SEED_REVIEWS } from "../seed/reviews";

const summaries = summariseTeam(SEED_TEAM, SEED_REVIEWS, CURRENT_MONTH);
const named = (name: string) => {
  const match = summaries.find((s) => s.employee.name === name);
  if (!match) throw new Error(`No summary for ${name}`);
  return match;
};

describe("scores", () => {
  it("overall is the mean of the three dimensions", () => {
    expect(overall({ outputQuality: 5, attendance: 4, teamwork: 3 })).toBe(4);
  });

  it("trend compares the last two months with the first two", () => {
    expect(trendDelta([4, 4, 4, 3, 3, 3])).toBe(-1);
    expect(trendDelta([3, 3, 4, 4])).toBe(1);
    expect(directionOf(0.3)).toBe("up");
    expect(directionOf(-0.3)).toBe("down");
    expect(directionOf(0.2)).toBe("flat");
  });
});

describe("needs attention", () => {
  it("flags people whose scores fell by half a point or more", () => {
    const flagged = summaries.filter((s) => s.needsAttention).map((s) => s.employee.name).sort();
    expect(flagged).toEqual(["Harpreet Kaur", "Karan Malhotra", "Rohan Deshmukh"]);
  });

  it("does not flag steady or improving people", () => {
    expect(named("Farhan Qureshi").trend).toBe("up");
    expect(named("Farhan Qureshi").needsAttention).toBe(false);
    expect(named("Ritika Chopra").trend).toBe("flat");
  });

  it("marks who is reviewed and who is pending this month", () => {
    expect(named("Arjun Mehta").status).toBe("reviewed");
    expect(named("Sneha Iyer").status).toBe("pending");
    expect(summaries.filter((s) => s.status === "pending")).toHaveLength(8);
  });
});

describe("who can open which page", () => {
  it("keeps employees out of the manager's pages", () => {
    for (const path of ["/overview", "/team", "/team/abc", "/reviews/new"]) {
      expect(canAccess("employee", path)).toBe(false);
      expect(canAccess("manager", path)).toBe(true);
    }
  });

  it("keeps the personal pages to employees and shares settings", () => {
    expect(canAccess("manager", "/me")).toBe(false);
    expect(canAccess("manager", "/me/feedback")).toBe(false);
    expect(canAccess("employee", "/me/feedback")).toBe(true);
    expect(canAccess("manager", "/settings")).toBe(true);
    expect(canAccess("employee", "/settings")).toBe(true);
  });

  it("sends each role to its own home", () => {
    expect(homeFor("manager")).toBe("/overview");
    expect(homeFor("employee")).toBe("/me");
  });
});
