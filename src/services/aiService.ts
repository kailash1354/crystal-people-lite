/**
 * AI Review Coach — MOCK implementation.
 *
 * Every function here returns locally computed text after a short delay so
 * the interface behaves like a real model call. To connect a real AI API,
 * keep the `AiService` interface and replace each body with a request to
 * your provider. Do the request from a server function or edge function so
 * the key is never shipped to the browser, and return the same shapes.
 */
import { CURRENT_MONTH, formatMonth, wait } from "./config";
import { employeesService } from "./employeesService";
import { reviewsService } from "./reviewsService";
import {
  dimensionLabel,
  overall,
  round1,
  strengthsAndFocus,
  summarise,
  summariseTeam,
} from "./scoring";
import type { EmployeeSummary } from "./scoring";
import { DIMENSIONS } from "./types";
import type { DimensionKey, Month, Score, Scores } from "./types";

export interface QualityFlag {
  /** The phrase that triggered the flag, if any. */
  phrase: string | null;
  advice: string;
}

export interface CommentQuality {
  /** 0–100. Does the comment name real work, numbers or moments? */
  specificity: number;
  /** 0–100. Does it say what to do next? */
  constructiveness: number;
  /** 0–100. Does it recognise strengths and name a growth area? */
  balance: number;
  flags: QualityFlag[];
}

export interface CoachInput {
  comment: string;
  employeeName: string;
  month: Month;
  /** Scores chosen so far; any may be missing. */
  scores: Partial<Scores>;
}

export interface EmployeeInsight {
  summary: string;
  strongest: { dimension: DimensionKey; detail: string };
  focus: { dimension: DimensionKey; detail: string };
  action: string;
}

export interface TeamInsightItem {
  employeeId: string;
  name: string;
  detail: string;
}

export interface TeamInsight {
  headline: string;
  risks: TeamInsightItem[];
  recognition: TeamInsightItem[];
}

export interface AiService {
  analyzeComment(comment: string): Promise<CommentQuality>;
  improveComment(input: CoachInput): Promise<string>;
  draftFromScores(input: CoachInput & { scores: Scores }): Promise<string>;
  getEmployeeInsight(employeeId: string): Promise<EmployeeInsight | null>;
  getTeamInsight(): Promise<TeamInsight>;
}

const VAGUE_PHRASES: { phrase: string; advice: string; replacement: string }[] = [
  { phrase: "good job", advice: "Say what was good: name the piece of work and what it led to.", replacement: "delivered dependable work" },
  { phrase: "great job", advice: "Say what was great: name the piece of work and what it led to.", replacement: "delivered strong work" },
  { phrase: "great work", advice: "Name the work and its result instead of praising it in general.", replacement: "delivered strong work" },
  { phrase: "good work", advice: "Name the work and its result instead of praising it in general.", replacement: "delivered dependable work" },
  { phrase: "nice work", advice: "Name the work and its result instead of praising it in general.", replacement: "delivered dependable work" },
  { phrase: "well done", advice: "Point to the moment that earned the praise.", replacement: "handled the month well" },
  { phrase: "keep it up", advice: "Say which habit to keep, so it can be repeated on purpose.", replacement: "keep doing this" },
  { phrase: "needs improvement", advice: "Say what should change and what better would look like.", replacement: "has a clear area to work on" },
  { phrase: "could be better", advice: "Say what should change and what better would look like.", replacement: "has room to grow" },
  { phrase: "work harder", advice: "Effort is hard to act on. Name the outcome you want instead.", replacement: "focus on finishing the agreed scope" },
  { phrase: "doing well", advice: "Name one thing that is going well and why it matters.", replacement: "performing consistently" },
  { phrase: "satisfactory", advice: "Describe the work rather than grading it.", replacement: "in line with expectations" },
];

const NEXT_STEP_CUES = ["next", "focus", "try", "let's", "should", "plan", "agreed", "keep", "consider", "aim", "would", "before", "going forward", "january"];
const STRENGTH_CUES = ["shipped", "delivered", "closed", "led", "strong", "excellent", "clear", "reliable", "improved", "helped", "ahead", "on time", "thorough", "best", "well", "documented", "cut", "reduced", "caught", "accurate", "smooth"];
const GROWTH_CUES = ["but", "though", "however", "missed", "late", "slipped", "needs", "still", "focus", "improve", "rework", "skipped", "behind", "without"];

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));
const countCues = (text: string, cues: string[]) => cues.filter((cue) => text.includes(cue)).length;
const firstName = (name: string) => name.split(" ")[0] ?? name;

function analyse(comment: string): CommentQuality {
  const text = comment.trim();
  const lower = text.toLowerCase();
  const words = text.length === 0 ? 0 : text.split(/\s+/).length;
  if (words === 0) return { specificity: 0, constructiveness: 0, balance: 0, flags: [] };

  const vague = VAGUE_PHRASES.filter((v) => lower.includes(v.phrase));
  const hasNumber = /\d/.test(text);
  // Capitalised words that do not start a sentence usually name a person, customer or project.
  const namesThings = /[a-z,;] [A-Z][a-z]{2,}/.test(text);

  const specificity = clamp(
    10 + Math.min(words, 35) + (hasNumber ? 25 : 0) + (namesThings ? 20 : 0) - vague.length * 22,
  );
  const constructiveness = clamp(
    10 + Math.min(countCues(lower, NEXT_STEP_CUES), 3) * 25 + Math.min(words, 30) * 0.5,
  );
  const strengths = countCues(lower, STRENGTH_CUES);
  const growth = countCues(lower, GROWTH_CUES);
  const balance = clamp(
    strengths > 0 && growth > 0
      ? 70 + Math.min(strengths + growth, 6) * 5
      : strengths > 0 || growth > 0
        ? 45
        : 15,
  );

  const flags: QualityFlag[] = vague.map((v) => ({ phrase: v.phrase, advice: v.advice }));
  if (!hasNumber && !namesThings) {
    flags.push({ phrase: null, advice: "Add one concrete example: a project, a date or a number." });
  }
  if (countCues(lower, NEXT_STEP_CUES) === 0) {
    flags.push({ phrase: null, advice: "Finish with one next step for the coming month." });
  }
  if (strengths > 0 && growth === 0 && words > 8) {
    flags.push({ phrase: null, advice: "Name one area to grow, so the praise reads as considered." });
  }
  if (growth > 0 && strengths === 0 && words > 8) {
    flags.push({ phrase: null, advice: "Recognise something that went well alongside the concern." });
  }
  return { specificity, constructiveness, balance, flags: flags.slice(0, 4) };
}

const DIMENSION_SENTENCES: Record<DimensionKey, Record<Score, string>> = {
  outputQuality: {
    1: "The work delivered this month fell well short of what the role needs, with repeated rework.",
    2: "Output was below expectations, and several pieces needed rework before they could be used.",
    3: "Output met expectations: the agreed work was delivered to a reasonable standard.",
    4: "Output was above expectations, delivered carefully and with little rework.",
    5: "Output was exceptional, with work others are already using as a reference.",
  },
  attendance: {
    1: "Attendance was a serious concern, with frequent unplanned absences.",
    2: "Attendance slipped, with several late starts or absences that were not flagged ahead of time.",
    3: "Attendance was acceptable, with the occasional missed session.",
    4: "Attendance was dependable across the month.",
    5: "Attendance was faultless, including every team session.",
  },
  teamwork: {
    1: "Collaboration broke down this month and colleagues were left without the support they needed.",
    2: "Collaboration was limited, and teammates had to chase for input and handovers.",
    3: "Collaboration was sound within the immediate team.",
    4: "Collaboration was a strength, with colleagues unblocked quickly.",
    5: "Collaboration was outstanding and lifted the people around them.",
  },
};

const NEXT_STEPS: Record<DimensionKey, string> = {
  outputQuality: "agree one deliverable with a clear definition of done and review it together mid-month",
  attendance: "agree a working pattern that is realistic and flag any absence the day before",
  teamwork: "pick one piece of work to pair on and share progress in the team channel weekly",
};

function rankDimensions(scores: Partial<Scores>) {
  const scored = DIMENSIONS.flatMap((d) => {
    const value = scores[d.key];
    return value ? [{ key: d.key, value }] : [];
  });
  const sorted = [...scored].sort((a, b) => b.value - a.value);
  return { strongest: sorted[0] ?? null, weakest: sorted[sorted.length - 1] ?? null, count: scored.length };
}

function draft(input: CoachInput & { scores: Scores }): string {
  const name = firstName(input.employeeName);
  const example = input.comment.trim();
  const { weakest } = rankDimensions(input.scores);
  const focus = weakest?.key ?? "outputQuality";
  const scoreLine = `Scores for ${formatMonth(input.month, "name")}: output quality ${input.scores.outputQuality}/5, attendance ${input.scores.attendance}/5, teamwork ${input.scores.teamwork}/5.`;
  const evidence = example ? `Manager's note: ${example}` : "[Add one concrete example from this month before sending - the coach will not invent one.]";
  const closing = `For ${formatMonth(nextMonth(input.month), "name")}, let's ${NEXT_STEPS[focus]}.`;
  return [`${name}'s ${formatMonth(input.month, "name")} check-in.`, scoreLine, evidence, closing].join(" ");
}

function nextMonth(month: Month): Month {
  const [year = "2026", m = "1"] = month.split("-");
  const next = Number(m) === 12 ? 1 : Number(m) + 1;
  const nextYear = Number(m) === 12 ? Number(year) + 1 : Number(year);
  return `${nextYear}-${String(next).padStart(2, "0")}`;
}

function improve(input: CoachInput): string {
  const name = firstName(input.employeeName);
  let body = input.comment.trim().replace(/\s+/g, " ");
  for (const v of VAGUE_PHRASES) {
    body = body.replace(new RegExp(v.phrase, "gi"), v.replacement);
  }
  if (body.length > 0) {
    body = body.charAt(0).toUpperCase() + body.slice(1);
    if (!/[.!?]$/.test(body)) body += ".";
  }
  const { strongest, weakest, count } = rankDimensions(input.scores);
  const parts: string[] = [];
  if (strongest && strongest.value >= 4) {
    parts.push(
      `${name}'s ${dimensionLabel(strongest.key).toLowerCase()} stood out in ${formatMonth(input.month, "name")}.`,
    );
  }
  if (body) parts.push(body);
  const lower = body.toLowerCase();
  if (weakest && count > 1 && weakest.value <= 3 && !lower.includes(dimensionLabel(weakest.key).toLowerCase())) {
    parts.push(`The area to work on is ${dimensionLabel(weakest.key).toLowerCase()}, which is not yet where the rest of the month was.`);
  }
  if (countCues(lower, NEXT_STEP_CUES) === 0) {
    const focus = weakest?.key ?? "outputQuality";
    parts.push(`For ${formatMonth(nextMonth(input.month), "name")}, let's ${NEXT_STEPS[focus]}.`);
  }
  return parts.join(" ");
}

function describeMove(summary: EmployeeSummary) {
  const first = summary.reviews[0];
  const last = summary.latest;
  if (!first || !last) return "";
  return `from ${round1(overall(first)).toFixed(1)} in ${formatMonth(first.month, "name")} to ${round1(overall(last)).toFixed(1)} in ${formatMonth(last.month, "name")}`;
}

function biggestDrop(summary: EmployeeSummary) {
  return [...DIMENSIONS].sort(
    (a, b) => summary.dimensionTrends[a.key] - summary.dimensionTrends[b.key],
  )[0]?.key ?? "outputQuality";
}

const EMPLOYEE_ACTIONS: Record<DimensionKey, string> = {
  outputQuality: "Pick one deliverable for next month and agree what finished looks like with your manager before you start.",
  attendance: "Agree a working pattern with your manager that you can keep to, and flag any absence the day before.",
  teamwork: "Offer to pair on one piece of work next month and share your progress in the team channel each week.",
};

export const aiService: AiService = {
  async analyzeComment(comment) {
    await wait(120);
    return analyse(comment);
  },
  async improveComment(input) {
    return (await serverAi("improve", input)) ?? improve(input);
  },
  async draftFromScores(input) {
    return (await serverAi("draft", input)) ?? draft(input);
  },
  async getEmployeeInsight(employeeId) {
    const [employee, reviews] = await Promise.all([
      employeesService.getById(employeeId),
      reviewsService.listForEmployee(employeeId),
    ]);
    await wait(900);
    if (!employee || reviews.length === 0) return null;
    const summary = summarise(employee, reviews, CURRENT_MONTH);
    const { strongest, focus } = strengthsAndFocus(summary);
    const move = describeMove(summary);
    const summaryText =
      summary.trend === "up"
        ? `Your overall score has climbed ${move}, and the improvement has held for more than one month.`
        : summary.trend === "down"
          ? `Your overall score has moved ${move}. The comments point to a few specific causes rather than a general slide.`
          : `Your overall score has stayed steady, ${move}, with a six-month average of ${round1(summary.average).toFixed(1)}.`;
    return {
      summary: summaryText,
      strongest: {
        dimension: strongest,
        detail: `Averaging ${round1(summary.dimensionAverages[strongest]).toFixed(1)} across ${summary.reviews.length} check-ins.`,
      },
      focus: {
        dimension: focus,
        detail:
          summary.dimensionAverages[focus] >= 4.5
            ? `Still strong at ${round1(summary.dimensionAverages[focus]).toFixed(1)}; this is simply your lowest of three high scores.`
            : `Averaging ${round1(summary.dimensionAverages[focus]).toFixed(1)}, your lowest of the three.`,
      },
      action: EMPLOYEE_ACTIONS[focus],
    };
  },
  async getTeamInsight() {
    const [team, reviews] = await Promise.all([employeesService.listTeam(), reviewsService.list()]);
    await wait(900);
    const summaries = summariseTeam(team, reviews, CURRENT_MONTH);
    const risks = summaries
      .filter((s) => s.needsAttention)
      .sort((a, b) => a.trendDelta - b.trendDelta)
      .map((s) => {
        const first = s.reviews[0];
        const last = s.latest;
        const fallen = DIMENSIONS.filter((d) => s.dimensionTrends[d.key] <= -1).map((d) => d.key);
        const dropped = fallen.length > 0 ? fallen : [biggestDrop(s)];
        const moves = dropped.map(
          (key) => `${dimensionLabel(key).toLowerCase()} from ${first?.[key] ?? "–"} to ${last?.[key] ?? "–"}`,
        );
        const sentence = `${moves.join(", ")} since ${first ? formatMonth(first.month, "name") : "the start"}.`;
        return {
          employeeId: s.employee.id,
          name: s.employee.name,
          detail: `${sentence.charAt(0).toUpperCase()}${sentence.slice(1)} Worth a check-in to understand the cause.`,
        };
      });
    const recognition = summaries
      .filter((s) => !s.needsAttention && (s.trendDelta >= 0.6 || s.average >= 4.6))
      .sort((a, b) => b.trendDelta - a.trendDelta)
      .slice(0, 4)
      .map((s) => ({
        employeeId: s.employee.id,
        name: s.employee.name,
        detail:
          s.trendDelta >= 0.6
            ? `Overall score up ${describeMove(s)}.`
            : `Has averaged ${round1(s.average).toFixed(1)} across six months without a dip.`,
      }));
    const headline =
      risks.length === 0
        ? "No one on the team is showing a sustained decline."
        : `${risks.length} ${risks.length === 1 ? "person is" : "people are"} on a sustained decline, and ${recognition.length} ${recognition.length === 1 ? "has" : "have"} earned recognition.`;
    return { headline, risks, recognition };
  },
};

async function serverAi(task: "improve" | "draft", input: CoachInput): Promise<string | null> {
  try {
    const res = await fetch("/api/ai", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ task, input }) });
    if (!res.ok) return null;
    const data = (await res.json()) as { text?: string };
    return data.text?.trim() ? data.text.trim() : null;
  } catch { return null; }
}
