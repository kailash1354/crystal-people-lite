import * as React from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Trend } from "@/components/ui/trend";
import { Search } from "@/components/icons";
import { cn, focusRing } from "@/lib/utils";
import { PageHeader } from "@/app/components/layout";
import { Person } from "@/app/components/person";
import { score, signed } from "@/app/format";
import { useTeamSummaries } from "@/app/queries";
import { CURRENT_MONTH, formatMonth } from "@/services/config";
import type { EmployeeSummary } from "@/services/scoring";
import { DEPARTMENTS } from "@/services/types";

export const Route = createFileRoute("/_workspace/team/")({
  head: () => ({
    meta: [
      { title: "Team — Crystal People Lite" },
      { name: "description", content: "All 20 people with their average score, trend, last review and this month's status." },
      { property: "og:title", content: "Team — Crystal People Lite" },
      { property: "og:description", content: "All 20 people with their average score, trend, last review and this month's status." },
    ],
  }),
  component: TeamPage,
});

const SORTS = {
  name: { label: "Name", compare: (a: EmployeeSummary, b: EmployeeSummary) => a.employee.name.localeCompare(b.employee.name) },
  "score-desc": { label: "Average, highest first", compare: (a: EmployeeSummary, b: EmployeeSummary) => b.average - a.average },
  "score-asc": { label: "Average, lowest first", compare: (a: EmployeeSummary, b: EmployeeSummary) => a.average - b.average },
  "trend-desc": { label: "Trend, most improved", compare: (a: EmployeeSummary, b: EmployeeSummary) => b.trendDelta - a.trendDelta },
  "trend-asc": { label: "Trend, steepest decline", compare: (a: EmployeeSummary, b: EmployeeSummary) => a.trendDelta - b.trendDelta },
} as const;
type SortKey = keyof typeof SORTS;

function TeamPage() {
  const { summaries } = useTeamSummaries();
  const [query, setQuery] = React.useState("");
  const [department, setDepartment] = React.useState("all");
  const [sort, setSort] = React.useState<SortKey>("name");

  const rows = React.useMemo(() => {
    if (!summaries) return [];
    const needle = query.trim().toLowerCase();
    return summaries
      .filter((s) => department === "all" || s.employee.department === department)
      .filter(
        (s) =>
          needle === "" ||
          s.employee.name.toLowerCase().includes(needle) ||
          s.employee.title.toLowerCase().includes(needle),
      )
      .sort(SORTS[sort].compare);
  }, [summaries, query, department, sort]);

  const filtered = query.trim() !== "" || department !== "all";

  return (
    <>
      <PageHeader
        eyebrow="Team"
        title="Everyone you review"
        description="Averages cover the last six months. Trend compares the two most recent check-ins with the first two."
      />

      <div className="flex flex-col gap-3 border-t border-border py-4 sm:flex-row sm:items-end">
        <div className="flex flex-1 flex-col gap-1.5">
          <Label htmlFor="team-search">Search</Label>
          <span className="relative block">
            <Icon
              icon={Search}
              className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="team-search"
              type="search"
              placeholder="Name or job title"
              className="pl-8"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </span>
        </div>
        <div className="flex flex-col gap-1.5 sm:w-44">
          <Label htmlFor="team-department">Department</Label>
          <Select id="team-department" value={department} onChange={(e) => setDepartment(e.target.value)}>
            <option value="all">All departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-col gap-1.5 sm:w-56">
          <Label htmlFor="team-sort">Sort by</Label>
          <Select id="team-sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            {(Object.keys(SORTS) as SortKey[]).map((key) => (
              <option key={key} value={key}>
                {SORTS[key].label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {!summaries ? (
        <div role="status" aria-label="Loading team" className="flex flex-col border-t border-border">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="flex h-12 items-center gap-3 border-b border-border">
              <Skeleton className="size-8 rounded-full" />
              <Skeleton className="h-3 w-40" />
              <Skeleton className="ml-auto h-3 w-24" />
            </div>
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<Icon icon={Search} />}
          title="No one matches"
          description={`Nobody ${department === "all" ? "on the team" : `in ${department}`} matches “${query.trim()}”. Check the spelling or clear the filters.`}
        >
          <Button
            variant="secondary"
            onClick={() => {
              setQuery("");
              setDepartment("all");
            }}
          >
            Clear filters
          </Button>
        </EmptyState>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Employee</TableHead>
                <TableHead className="hidden md:table-cell">Department</TableHead>
                <TableHead align="right">Average</TableHead>
                <TableHead align="right">Trend</TableHead>
                <TableHead className="hidden md:table-cell">Last review</TableHead>
                <TableHead>{formatMonth(CURRENT_MONTH, "name")}</TableHead>
                <TableHead align="right">
                  <span className="sr-only">Action</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((s) => (
                <TableRow key={s.employee.id}>
                  <TableCell className="h-14">
                    <Link
                      to="/team/$employeeId"
                      params={{ employeeId: s.employee.id }}
                      className={cn("inline-flex rounded-md", focusRing)}
                    >
                      <Person employee={s.employee} />
                    </Link>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">{s.employee.department}</TableCell>
                  <TableCell align="right" className="font-medium">
                    {score(s.average)}
                  </TableCell>
                  <TableCell align="right">
                    <Trend direction={s.trend}>{signed(s.trendDelta)}</Trend>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">
                    {s.lastReviewMonth ? formatMonth(s.lastReviewMonth, "short") : "Never"}
                  </TableCell>
                  <TableCell>
                    {s.status === "reviewed" ? (
                      <Badge variant="success" dot>
                        Reviewed
                      </Badge>
                    ) : (
                      <Badge variant="warning" dot>
                        Pending
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <Button asChild variant={s.status === "pending" ? "secondary" : "ghost"} size="sm">
                      <Link
                        to="/reviews/new"
                        search={s.status === "pending" ? { employee: s.employee.id } : { employee: s.employee.id, edit: true }}
                      >
                        {s.status === "pending" ? "Review" : "Edit"}
                        <span className="sr-only"> {s.employee.name}</span>
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="border-t border-border pt-3 text-caption text-muted-foreground" aria-live="polite">
            {filtered ? `${rows.length} of ${summaries.length} people` : `${summaries.length} people`}
          </p>
        </>
      )}
    </>
  );
}
