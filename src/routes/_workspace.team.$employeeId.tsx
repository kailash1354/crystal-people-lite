import { Link, createFileRoute } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { EmptyState } from "@/components/ui/empty-state";
import { Heading } from "@/components/ui/heading";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { Stat } from "@/components/ui/stat";
import { Text } from "@/components/ui/text";
import { Trend } from "@/components/ui/trend";
import { ArrowLeft, Pencil, TriangleAlert, UserRound } from "@/components/icons";
import { cn, focusRing } from "@/lib/utils";
import { DimensionArea } from "@/app/components/charts";
import { Section } from "@/app/components/layout";
import { PersonAvatar } from "@/app/components/person";
import { ReviewHistory } from "@/app/components/review-history";
import { firstName, score, signed } from "@/app/format";
import { useEmployeeSummary } from "@/app/queries";
import { CURRENT_MONTH, formatDate, formatMonth } from "@/services/config";
import { directionOf, overall } from "@/services/scoring";
import { DIMENSIONS } from "@/services/types";

export const Route = createFileRoute("/_workspace/team/$employeeId")({
  head: () => ({
    meta: [
      { title: "Employee history — Crystal People Lite" },
      { name: "description", content: "One person's check-in history: scores by dimension, trend and every manager comment." },
      { property: "og:title", content: "Employee history — Crystal People Lite" },
      { property: "og:description", content: "One person's check-in history: scores by dimension, trend and every manager comment." },
    ],
  }),
  component: EmployeeDetailPage,
});

function BackLink() {
  return (
    <Link
      to="/team"
      className={cn(
        "mb-8 inline-flex items-center gap-1.5 rounded-sm text-ui text-muted-foreground transition-colors hover:text-foreground",
        focusRing,
      )}
    >
      <Icon icon={ArrowLeft} size="sm" />
      Team
    </Link>
  );
}

function EmployeeDetailPage() {
  const { employeeId } = Route.useParams();
  const { summary, notFound } = useEmployeeSummary(employeeId);
  const month = formatMonth(CURRENT_MONTH, "name");

  if (notFound) {
    return (
      <>
        <BackLink />
        <EmptyState
          icon={<Icon icon={UserRound} />}
          title="This person is not on your team"
          description="The link may be out of date. Go back to the team list to find them."
        >
          <Button asChild variant="secondary">
            <Link to="/team">Back to team</Link>
          </Button>
        </EmptyState>
      </>
    );
  }

  if (!summary) {
    return (
      <div role="status" aria-label="Loading employee" className="flex flex-col gap-8">
        <Skeleton className="h-3 w-16" />
        <div className="flex items-center gap-4">
          <Skeleton className="size-14 rounded-full" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-3 w-72" />
          </div>
        </div>
        <Skeleton className="h-24" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  const { employee, latest } = summary;
  const reviewedThisMonth = summary.status === "reviewed";

  return (
    <>
      <BackLink />
      <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5 pb-10">
        <div className="flex items-center gap-4">
          <PersonAvatar employee={employee} size="xl" />
          <div className="flex flex-col gap-1.5">
            <Heading as="h1" size="h1">
              {employee.name}
            </Heading>
            <Text size="ui" tone="muted" className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {employee.title}
              <Badge variant="outline">{employee.department}</Badge>
              <span>Joined {formatDate(employee.joinedOn)}</span>
            </Text>
          </div>
        </div>
        <Button asChild variant={reviewedThisMonth ? "secondary" : "primary"}>
          <Link
            to="/reviews/new"
            search={reviewedThisMonth ? { employee: employee.id, edit: true } : { employee: employee.id }}
          >
            <Icon icon={Pencil} />
            {reviewedThisMonth ? `Edit ${month} review` : `Write ${month} review`}
          </Link>
        </Button>
      </header>

      {summary.needsAttention ? (
        <Callout
          variant="warning"
          icon={<Icon icon={TriangleAlert} />}
          title={`${firstName(employee.name)}'s scores have fallen ${Math.abs(summary.trendDelta).toFixed(1)} points since ${formatMonth(summary.reviews[0]?.month ?? CURRENT_MONTH, "name")}`}
          className="mb-8"
        >
          Read the recent comments below before the next one-to-one.
        </Callout>
      ) : null}

      <div className="grid grid-cols-1 gap-y-8 border-y border-border py-8 sm:grid-cols-3">
        <Stat
          label="Six-month average"
          value={score(summary.average)}
          caption={`${summary.reviews.length} check-ins`}
          className="sm:pr-6"
        />
        <Stat
          label={latest ? `Latest · ${formatMonth(latest.month, "name")}` : "Latest"}
          value={latest ? score(overall(latest)) : "–"}
          {...(summary.deltaVsPrevious !== null
            ? {
                delta: signed(summary.deltaVsPrevious),
                trend:
                  summary.deltaVsPrevious > 0.05
                    ? ("positive" as const)
                    : summary.deltaVsPrevious < -0.05
                      ? ("negative" as const)
                      : ("neutral" as const),
              }
            : {})}
          caption="vs. the month before"
          className="border-border sm:border-l sm:px-6"
        />
        <div className="flex flex-col gap-1.5 border-border sm:border-l sm:pl-6">
          <p className="text-caption text-muted-foreground">Trend since {formatMonth(summary.reviews[0]?.month ?? CURRENT_MONTH, "name")}</p>
          <p className="font-display text-h1 tabular-nums">{signed(summary.trendDelta)}</p>
          <Trend direction={summary.trend}>
            {summary.trend === "up" ? "Improving" : summary.trend === "down" ? "Declining" : "Steady"}
          </Trend>
        </div>
      </div>

      <div className="grid gap-x-10 gap-y-10 pt-10 md:grid-cols-3">
        {DIMENSIONS.map((d) => (
          <Section
            key={d.key}
            className="border-t-0 pt-0"
            title={d.label}
            action={
              <Trend direction={directionOf(summary.dimensionTrends[d.key])}>
                {signed(summary.dimensionTrends[d.key])}
              </Trend>
            }
            description={`Average ${score(summary.dimensionAverages[d.key])}`}
          >
            <DimensionArea
              data={summary.reviews}
              dimension={d.key}
              label={`${employee.name}'s ${d.label.toLowerCase()} score by month`}
            />
          </Section>
        ))}
      </div>

      <Section
        className="mt-12"
        title="Check-in history"
        description="Every review and comment, newest first."
      >
        <ReviewHistory
          reviews={summary.reviews}
          emptyHint={`${firstName(employee.name)}'s first review will appear here once it is submitted.`}
        />
      </Section>
    </>
  );
}
