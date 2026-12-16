import { Link, createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { RadialGauge } from "@/components/ui/radial-gauge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Text } from "@/components/ui/text";
import { Trend } from "@/components/ui/trend";
import { ArrowRight, Clock, Inbox } from "@/components/icons";
import { DimensionLines } from "@/app/components/charts";
import { CoachWriting, InsightCard, Typed } from "@/app/components/insight";
import { PageHeader, Section } from "@/app/components/layout";
import { firstName, score, signed } from "@/app/format";
import { employeeInsightQuery, useEmployeeSummary } from "@/app/queries";
import { useCurrentUser } from "@/app/session";
import { CURRENT_MONTH, formatDate, formatMonth } from "@/services/config";
import { dimensionLabel, directionOf, overall, strengthsAndFocus } from "@/services/scoring";
import type { EmployeeSummary } from "@/services/scoring";
import { DIMENSIONS, SCORE_LABELS } from "@/services/types";

export const Route = createFileRoute("/_workspace/me/")({
  head: () => ({
    meta: [
      { title: "My dashboard — Crystal People Lite" },
      { name: "description", content: "Your latest check-in scores, how they compare with last month, and your six-month history." },
      { property: "og:title", content: "My dashboard — Crystal People Lite" },
      { property: "og:description", content: "Your latest check-in scores, how they compare with last month, and your six-month history." },
    ],
  }),
  component: MyDashboardPage,
});

function MyDashboardPage() {
  const user = useCurrentUser();
  const { summary } = useEmployeeSummary(user.id);

  if (!summary) {
    return (
      <div role="status" aria-label="Loading your dashboard" className="flex flex-col gap-10">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-9 w-72" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <div className="grid gap-8 border-y border-border py-8 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-56" />
      </div>
    );
  }

  const { latest, previous } = summary;
  if (!latest) {
    return (
      <>
        <PageHeader eyebrow={formatMonth(CURRENT_MONTH)} title={`Welcome, ${firstName(user.name)}`} />
        <EmptyState
          icon={<Icon icon={Inbox} />}
          title="No check-ins yet"
          description="Your scores and your manager's comments will appear here after your first monthly review."
        />
      </>
    );
  }

  const isCurrent = latest.month === CURRENT_MONTH;
  const latestMonth = formatMonth(latest.month, "name");

  return (
    <>
      <PageHeader
        eyebrow={formatMonth(latest.month)}
        title={`Your ${latestMonth} check-in`}
        description={`Reviewed on ${formatDate(latest.updatedAt ?? latest.createdAt)}. Scores run from 1 to 5.`}
        actions={
          <Button asChild variant="secondary">
            <Link to="/me/feedback">
              Read all feedback
              <Icon icon={ArrowRight} />
            </Link>
          </Button>
        }
      />

      {!isCurrent ? (
        <Callout variant="neutral" icon={<Icon icon={Clock} />} title={`Your ${formatMonth(CURRENT_MONTH, "name")} check-in has not been submitted yet`} className="mb-8">
          Showing {latestMonth}, your most recent review.
        </Callout>
      ) : null}

      <div className="grid grid-cols-2 gap-y-8 border-y border-border py-8 lg:grid-cols-[1.1fr_1fr_1fr_1fr]">
        <div className="col-span-2 flex flex-col gap-1.5 lg:col-span-1 lg:pr-6">
          <p className="text-caption text-muted-foreground">Overall</p>
          <p className="font-display text-display leading-none tabular-nums">{score(overall(latest))}</p>
          <p className="flex flex-wrap items-baseline gap-x-1.5 pt-1 text-caption text-muted-foreground">
            {summary.deltaVsPrevious !== null && previous ? (
              <>
                <Trend direction={directionOf(summary.deltaVsPrevious)}>
                  {Math.abs(summary.deltaVsPrevious) < 0.05 ? "No change" : signed(summary.deltaVsPrevious)}
                </Trend>
                vs. {formatMonth(previous.month, "name")}
              </>
            ) : (
              "Your first check-in"
            )}
          </p>
          <p className="text-caption text-muted-foreground">
            Six-month average <span className="font-medium text-foreground tabular-nums">{score(summary.average)}</span>
          </p>
        </div>
        {DIMENSIONS.map((d, index) => {
          const value = latest[d.key];
          const change = previous ? value - previous[d.key] : null;
          return (
            <div
              key={d.key}
              className={`flex min-w-0 items-center gap-4 border-border pr-3 lg:border-l lg:pl-6 ${index === 2 ? "col-span-2 lg:col-span-1" : ""}`}
            >
              <RadialGauge value={value} max={5} aria-label={`${d.label}: ${value} out of 5`}>
                <span className="font-display text-h2 tabular-nums">{value}</span>
              </RadialGauge>
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-ui font-medium">{d.label}</p>
                <p className="text-caption text-muted-foreground">{SCORE_LABELS[value]}</p>
                {change !== null ? (
                  <Trend direction={change > 0 ? "up" : change < 0 ? "down" : "flat"}>
                    {change === 0 ? "No change" : signed(change)}
                  </Trend>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <figure className="max-w-3xl py-10">
        <Text size="overline" tone="muted">
          From your manager
        </Text>
        <blockquote className="mt-3 font-display text-h2 text-pretty">{latest.comment}</blockquote>
      </figure>

      <MonthlyInsight employeeId={user.id} />

      <div className="grid gap-x-12 gap-y-10 pt-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Section title="Score history" description="Each dimension across your check-ins.">
          <DimensionLines data={summary.reviews} label="Your scores by dimension for each month" />
        </Section>
        <Section title="Strengths and focus areas" description="Worked out from your six-month averages.">
          <StrengthsList summary={summary} />
        </Section>
      </div>

      <Section className="mt-12" title="Monthly breakdown">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Month</TableHead>
              {DIMENSIONS.map((d) => (
                <TableHead key={d.key} align="right">
                  {d.label}
                </TableHead>
              ))}
              <TableHead align="right">Overall</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...summary.reviews].reverse().map((review) => (
              <TableRow key={review.id}>
                <TableCell className="h-11 font-medium">{formatMonth(review.month)}</TableCell>
                {DIMENSIONS.map((d) => (
                  <TableCell key={d.key} align="right" className="h-11">
                    {review[d.key]}
                  </TableCell>
                ))}
                <TableCell align="right" className="h-11 font-medium">
                  {score(overall(review))}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>
    </>
  );
}

function StrengthsList({ summary }: { summary: EmployeeSummary }) {
  const { strongest, focus, mostImproved } = strengthsAndFocus(summary);
  const rows = [
    {
      label: "Strength",
      dimension: strongest,
      detail: `Your highest average at ${score(summary.dimensionAverages[strongest])}.`,
    },
    ...(mostImproved
      ? [
          {
            label: "Most improved",
            dimension: mostImproved,
            detail: `Up ${signed(summary.dimensionTrends[mostImproved]).replace("+", "")} since ${formatMonth(summary.reviews[0]?.month ?? CURRENT_MONTH, "name")}.`,
          },
        ]
      : []),
    {
      label: "Focus area",
      dimension: focus,
      detail:
        focus === strongest
          ? "All three dimensions are level; pick one to stretch."
          : `Your lowest average at ${score(summary.dimensionAverages[focus])}.`,
    },
  ];
  return (
    <dl className="flex flex-col">
      {rows.map((row) => (
        <div key={row.label} className="flex flex-col gap-0.5 border-b border-border py-3 first:pt-0 last:border-0">
          <dt className="text-caption text-muted-foreground">{row.label}</dt>
          <dd className="flex flex-col gap-0.5">
            <span className="text-h4 font-semibold">{dimensionLabel(row.dimension)}</span>
            <span className="text-ui text-muted-foreground">{row.detail}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function MonthlyInsight({ employeeId }: { employeeId: string }) {
  const insight = useQuery(employeeInsightQuery(employeeId));
  return (
    <InsightCard title="AI Monthly Insight" source="From your last six check-ins">
      {insight.data ? (
        <>
          <p className="max-w-3xl text-body-lg text-pretty">
            <Typed text={insight.data.summary} />
          </p>
          <dl className="grid gap-x-10 gap-y-5 border-t border-border pt-5 md:grid-cols-3">
            <div className="flex flex-col gap-1">
              <dt className="text-caption text-muted-foreground">Strongest dimension</dt>
              <dd className="text-h4 font-semibold">{dimensionLabel(insight.data.strongest.dimension)}</dd>
              <dd className="text-ui text-muted-foreground">{insight.data.strongest.detail}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-caption text-muted-foreground">Focus area</dt>
              <dd className="text-h4 font-semibold">{dimensionLabel(insight.data.focus.dimension)}</dd>
              <dd className="text-ui text-muted-foreground">{insight.data.focus.detail}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-caption text-muted-foreground">Suggested action</dt>
              <dd className="text-ui text-pretty">{insight.data.action}</dd>
            </div>
          </dl>
        </>
      ) : insight.isLoading ? (
        <CoachWriting label="Reading your last six check-ins" />
      ) : (
        <Text size="ui" tone="muted">
          An insight will appear after your first check-in.
        </Text>
      )}
    </InsightCard>
  );
}
