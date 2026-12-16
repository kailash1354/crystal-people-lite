import type * as React from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Icon } from "@/components/ui/icon";
import { RadialGauge } from "@/components/ui/radial-gauge";
import { Skeleton } from "@/components/ui/skeleton";
import { Stat } from "@/components/ui/stat";
import { Text } from "@/components/ui/text";
import { Trend } from "@/components/ui/trend";
import { ArrowRight, CheckCircle2, Pencil } from "@/components/icons";
import { cn, focusRing } from "@/lib/utils";
import { DimensionLines, DistributionBars } from "@/app/components/charts";
import { CoachWriting, InsightCard, Typed } from "@/app/components/insight";
import { PageHeader, Section } from "@/app/components/layout";
import { Person } from "@/app/components/person";
import { score, signed } from "@/app/format";
import { teamInsightQuery, useTeamSummaries } from "@/app/queries";
import { CURRENT_MONTH, HISTORY_MONTHS, formatMonth } from "@/services/config";
import { directionOf, distribution, overall, teamMonthly } from "@/services/scoring";
import type { EmployeeSummary } from "@/services/scoring";
import type { TeamInsightItem } from "@/services/aiService";
import { DIMENSIONS } from "@/services/types";
import type { DimensionKey } from "@/services/types";

export const Route = createFileRoute("/_workspace/overview")({
  head: () => ({
    meta: [
      { title: "Team overview — Crystal People Lite" },
      { name: "description", content: "Team averages, this month's check-in progress, trends and who needs attention." },
      { property: "og:title", content: "Team overview — Crystal People Lite" },
      { property: "og:description", content: "Team averages, this month's check-in progress, trends and who needs attention." },
    ],
  }),
  component: OverviewPage,
});

const mean = (values: number[]) =>
  values.length === 0 ? 0 : values.reduce((sum, v) => sum + v, 0) / values.length;

function OverviewPage() {
  const { summaries, reviews } = useTeamSummaries();
  const month = formatMonth(CURRENT_MONTH, "name");

  if (!summaries || !reviews) return <OverviewSkeleton />;

  const reviewed = summaries.filter((s) => s.status === "reviewed");
  const pending = summaries.filter((s) => s.status === "pending");
  const monthly = teamMonthly(reviews, HISTORY_MONTHS);
  const firstMonth = monthly[0];
  const withReviews = summaries.filter((s) => s.latest);
  /** Mean of everyone's latest check-in, and how far that is from the first month's team average. */
  const stat = (key: DimensionKey | "overall") => {
    const now = mean(
      withReviews.map((s) => (s.latest ? (key === "overall" ? overall(s.latest) : s.latest[key]) : 0)),
    );
    return { now, delta: firstMonth ? now - firstMonth[key] : 0 };
  };
  const overallStat = stat("overall");
  const since = firstMonth ? `since ${formatMonth(firstMonth.month, "name")}` : "";
  const top = [...summaries].sort((a, b) => b.average - a.average).slice(0, 5);
  const attention = summaries
    .filter((s) => s.needsAttention)
    .sort((a, b) => a.trendDelta - b.trendDelta);

  return (
    <>
      <PageHeader
        eyebrow={`${formatMonth(CURRENT_MONTH)} check-ins`}
        title="Team overview"
        description={
          pending.length === 0
            ? `All ${summaries.length} ${month} reviews are in.`
            : `${reviewed.length} of ${summaries.length} ${month} reviews are in. ${pending.length} still to write before the month closes.`
        }
        actions={
          <Button asChild>
            <Link to="/reviews/new">
              <Icon icon={Pencil} />
              Submit review
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-y-8 border-y border-border py-8 lg:grid-cols-4">
        <Stat
          label="Team average"
          value={score(overallStat.now)}
          delta={change(overallStat.delta)}
          trend={trendTone(overallStat.delta)}
          caption={since}
          className="pr-4"
        />
        {DIMENSIONS.map((d, index) => {
          const s = stat(d.key);
          return (
            <Stat
              key={d.key}
              label={d.label}
              value={score(s.now)}
              delta={change(s.delta)}
              trend={trendTone(s.delta)}
              caption={since}
              className={cn(
                "border-border pl-5 pr-4 lg:border-l",
                index === 0 ? "border-l" : index === 1 ? "pl-0 lg:pl-5" : "border-l",
              )}
            />
          );
        })}
      </div>

      <div className="grid gap-x-12 gap-y-10 pt-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-10">
        <Section
            className="border-t-0 pt-0"
            title="Six-month trend"
            description="Team average for each dimension, July to December."
          >
            <DimensionLines
              data={monthly}
              domain={[3, 5]}
              ticks={[3, 3.5, 4, 4.5, 5]}
              label={`Team average by dimension from ${formatMonth(HISTORY_MONTHS[0] ?? "")} to ${formatMonth(CURRENT_MONTH)}`}
            />
          </Section>
          <Section title="Score distribution" description="Number of people in each band of six-month average.">
            <DistributionBars
              data={distribution(summaries)}
              label="Number of people in each band of six-month average score"
            />
          </Section>
        </div>

        <Section
          className="border-t-0 pt-0"
          title={`${month} check-ins`}
          description={pending.length === 0 ? "Everyone has been reviewed." : "Still waiting on these reviews."}
        >
          <div className="flex items-center gap-5">
            <RadialGauge
              value={reviewed.length}
              max={summaries.length}
              size="lg"
              aria-label={`${month} reviews submitted`}
            >
              <span className="font-display text-h2 tabular-nums">{reviewed.length}</span>
              <span className="text-caption text-muted-foreground">of {summaries.length}</span>
            </RadialGauge>
            <div className="flex flex-col gap-1">
              <Text size="ui" className="font-medium">
                {Math.round((reviewed.length / summaries.length) * 100)}% submitted
              </Text>
              <Text size="caption" tone="muted">
                {pending.length} pending · closes 31 December
              </Text>
            </div>
          </div>
          {pending.length > 0 ? (
            <ul className="flex flex-col">
              {pending.map((s) => (
                <li key={s.employee.id} className="border-t border-border">
                  <Link
                    to="/reviews/new"
                    search={{ employee: s.employee.id }}
                    className={cn(
                      "group flex items-center justify-between gap-3 rounded-md py-2.5 transition-colors hover:bg-muted/60",
                      focusRing,
                    )}
                  >
                    <Person employee={s.employee} detail={s.employee.department} />
                    <span className="flex items-center gap-1 pr-1 text-caption font-medium text-muted-foreground group-hover:text-foreground">
                      Review
                      <Icon icon={ArrowRight} size="sm" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Callout variant="success" icon={<Icon icon={CheckCircle2} />} title="Nothing left to write" />
          )}
        </Section>
      </div>

      <div className="pt-12">
        <TeamInsight />
      </div>

      <div className="grid gap-x-12 gap-y-10 pt-12 md:grid-cols-2">
        <Section title="Top performers" description="Highest six-month averages.">
          <PeopleList summaries={top} value={(s) => score(s.average)} />
        </Section>
        <Section title="Needs attention" description="Scores down half a point or more.">
          {attention.length === 0 ? (
            <Text size="ui" tone="muted">
              No one is on a sustained decline.
            </Text>
          ) : (
            <PeopleList
              summaries={attention}
              value={(s) => <Trend direction={directionOf(s.trendDelta)}>{signed(s.trendDelta)}</Trend>}
            />
          )}
        </Section>
      </div>
    </>
  );
}

const change = (delta: number) => (Math.abs(delta) < 0.05 ? "No change" : signed(delta));

const trendTone = (delta: number) =>
  delta >= 0.05 ? ("positive" as const) : delta <= -0.05 ? ("negative" as const) : ("neutral" as const);

function PeopleList({
  summaries,
  value,
}: {
  summaries: EmployeeSummary[];
  value: (summary: EmployeeSummary) => React.ReactNode;
}) {
  return (
    <ul className="flex flex-col">
      {summaries.map((s) => (
        <li key={s.employee.id} className="border-b border-border last:border-0">
          <Link
            to="/team/$employeeId"
            params={{ employeeId: s.employee.id }}
            className={cn(
              "flex items-center justify-between gap-3 rounded-md py-2.5 transition-colors hover:bg-muted/60",
              focusRing,
            )}
          >
            <Person employee={s.employee} detail={s.employee.department} />
            <span className="pr-1 text-ui font-medium tabular-nums">{value(s)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function InsightList({ title, items }: { title: string; items: TeamInsightItem[] }) {
  return (
    <div className="flex flex-col gap-3">
      <Text size="caption" tone="muted" className="font-medium">
        {title}
      </Text>
      <ul className="flex flex-col gap-4">
        {items.map((item) => (
          <li key={item.employeeId} className="flex flex-col gap-0.5">
            <Link
              to="/team/$employeeId"
              params={{ employeeId: item.employeeId }}
              className={cn(
                "w-fit rounded-sm text-ui font-medium underline-offset-4 hover:underline",
                focusRing,
              )}
            >
              {item.name}
            </Link>
            <Text size="ui" tone="muted" className="text-pretty">
              {item.detail}
            </Text>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TeamInsight() {
  const insight = useQuery(teamInsightQuery);
  return (
    <InsightCard title="AI Team Insight" source="From six months of check-ins">
      {insight.data ? (
        <>
          <p className="max-w-3xl font-display text-h2 text-balance">
            <Typed text={insight.data.headline} />
          </p>
          <div className="grid gap-x-12 gap-y-8 border-t border-border pt-5 md:grid-cols-2">
            <InsightList title="Sustained decline - check in" items={insight.data.risks} />
            <InsightList title="Recognition opportunities" items={insight.data.recognition} />
          </div>
        </>
      ) : (
        <CoachWriting label="Reading six months of check-ins" />
      )}
    </InsightCard>
  );
}

function OverviewSkeleton() {
  return (
    <div role="status" aria-label="Loading team overview" className="flex flex-col gap-10">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-8 border-y border-border py-8 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col gap-3">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-9 w-16" />
            <Skeleton className="h-3 w-28" />
          </div>
        ))}
      </div>
      <div className="grid gap-12 lg:grid-cols-[1.7fr_1fr]">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}
