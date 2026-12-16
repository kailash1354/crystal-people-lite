import * as React from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Label } from "@/components/ui/label";
import { RatingScale } from "@/components/ui/rating-scale";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toaster";
import { CircleAlert, Pencil } from "@/components/icons";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/app/components/layout";
import { Person } from "@/app/components/person";
import { firstName, score } from "@/app/format";
import { useTeamSummaries } from "@/app/queries";
import { ReviewCoach } from "@/app/review-coach";
import { useCurrentUser } from "@/app/session";
import { COMMENT_MAX, COMMENT_MIN, CURRENT_MONTH, formatDate, formatMonth } from "@/services/config";
import { DuplicateReviewError, reviewsService } from "@/services/reviewsService";
import type { EmployeeSummary } from "@/services/scoring";
import { DIMENSIONS, SCORE_LABELS } from "@/services/types";
import type { DimensionKey, Review, Score } from "@/services/types";

interface ReviewSearch {
  employee?: string;
  edit?: boolean;
}

export const Route = createFileRoute("/_workspace/reviews/new")({
  validateSearch: (search: Record<string, unknown>): ReviewSearch => ({
    ...(typeof search["employee"] === "string" ? { employee: search["employee"] } : {}),
    ...(search["edit"] === true ? { edit: true } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Submit review — Crystal People Lite" },
      { name: "description", content: "Score output quality, attendance and teamwork, and write this month's comment with the AI Review Coach." },
      { property: "og:title", content: "Submit review — Crystal People Lite" },
      { property: "og:description", content: "Score output quality, attendance and teamwork, and write this month's comment with the AI Review Coach." },
    ],
  }),
  component: SubmitReviewPage,
});

const DIMENSION_HINTS: Record<DimensionKey, string> = {
  outputQuality: "The standard and reliability of the work delivered.",
  attendance: "Presence, punctuality and notice given for absences.",
  teamwork: "How they work with, support and communicate with others.",
};

function SubmitReviewPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { summaries } = useTeamSummaries();
  const month = formatMonth(CURRENT_MONTH);
  const selected = summaries?.find((s) => s.employee.id === search.employee) ?? null;
  const existing = selected?.reviews.find((r) => r.month === CURRENT_MONTH) ?? null;
  const editing = Boolean(existing && search.edit);

  const choose = (employee: string) =>
    void navigate({ to: "/reviews/new", search: employee ? { employee } : {}, replace: true });

  return (
    <>
      <PageHeader
        eyebrow={`${month} check-in`}
        title={editing ? "Edit review" : "Submit review"}
        description="Three scores and a comment. Each person gets one review a month; this month's can be edited until it closes."
      />

      {!summaries ? (
        <div role="status" aria-label="Loading review form" className="flex max-w-xl flex-col gap-6 border-t border-border pt-8">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : (
        <div className="grid items-start gap-x-12 gap-y-10 border-t border-border pt-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-y-8">
          <div className="contents">
            <Field
              className="min-w-0 lg:col-start-1"
              label="Employee"
              hint={selected ? `${selected.employee.title} · ${selected.employee.department}` : "Pending reviews are listed first."}
            >
              <Select size="lg" value={search.employee ?? ""} onChange={(e) => choose(e.target.value)}>
                <option value="">Choose a person</option>
                <optgroup label={`Pending for ${formatMonth(CURRENT_MONTH, "name")}`}>
                  {summaries
                    .filter((s) => s.status === "pending")
                    .map((s) => (
                      <option key={s.employee.id} value={s.employee.id}>
                        {s.employee.name}
                      </option>
                    ))}
                </optgroup>
                <optgroup label="Already reviewed">
                  {summaries
                    .filter((s) => s.status === "reviewed")
                    .map((s) => (
                      <option key={s.employee.id} value={s.employee.id}>
                        {s.employee.name}
                      </option>
                    ))}
                </optgroup>
              </Select>
            </Field>

            {selected && existing && !editing ? (
              <Callout
                variant="warning"
                className="lg:col-start-1"
                icon={<Icon icon={CircleAlert} />}
                title={`${firstName(selected.employee.name)} already has a ${month} review`}
              >
                <p>
                  Each person gets one review a month, so a second one cannot be submitted. You can edit
                  the review you wrote on {formatDate(existing.createdAt)} instead.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button asChild size="sm">
                    <Link to="/reviews/new" search={{ employee: selected.employee.id, edit: true }} replace>
                      <Icon icon={Pencil} />
                      Edit {formatMonth(CURRENT_MONTH, "name")} review
                    </Link>
                  </Button>
                  <Button asChild variant="secondary" size="sm">
                    <Link to="/team/$employeeId" params={{ employeeId: selected.employee.id }}>
                      View history
                    </Link>
                  </Button>
                </div>
              </Callout>
            ) : null}

            <ReviewForm
              key={`${selected?.employee.id ?? "none"}:${editing ? "edit" : "new"}`}
              selected={selected}
              existing={editing ? existing : null}
              locked={Boolean(existing && !editing)}
            />
          </div>
        </div>
      )}
    </>
  );
}

type Draft = Record<DimensionKey, number | null>;
const EMPTY: Draft = { outputQuality: null, attendance: null, teamwork: null };

function ReviewForm({
  selected,
  existing,
  locked,
}: {
  selected: EmployeeSummary | null;
  existing: Review | null;
  locked: boolean;
}) {
  const manager = useCurrentUser();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [scores, setScores] = React.useState<Draft>(
    existing
      ? { outputQuality: existing.outputQuality, attendance: existing.attendance, teamwork: existing.teamwork }
      : EMPTY,
  );
  const [comment, setComment] = React.useState(existing?.comment ?? "");
  const [attempted, setAttempted] = React.useState(false);
  const disabled = !selected || locked;
  const length = comment.trim().length;

  const scoreError = (key: DimensionKey) =>
    attempted && scores[key] === null ? "Choose a score from 1 to 5." : null;
  const commentError = !attempted
    ? length > COMMENT_MAX
      ? `Shorten the comment by ${length - COMMENT_MAX} characters.`
      : null
    : length < COMMENT_MIN
      ? `Write at least ${COMMENT_MIN} characters so the feedback is useful. ${length} so far.`
      : length > COMMENT_MAX
        ? `Shorten the comment by ${length - COMMENT_MAX} characters.`
        : null;

  const mutation = useMutation({
    mutationFn: async () => {
      if (!selected) throw new Error("No employee selected");
      const values = {
        outputQuality: scores.outputQuality as Score,
        attendance: scores.attendance as Score,
        teamwork: scores.teamwork as Score,
        comment,
      };
      return existing
        ? reviewsService.update(existing.id, values)
        : reviewsService.submit({
            ...values,
            employeeId: selected.employee.id,
            managerId: manager.id,
            month: CURRENT_MONTH,
          });
    },
    onSuccess: async (review) => {
      await queryClient.invalidateQueries({ queryKey: ["reviews"] });
      toast.success(existing ? "Review updated" : "Review submitted", {
        description: `${selected?.employee.name ?? ""} · ${formatMonth(review.month)}`,
      });
      void navigate({ to: "/team/$employeeId", params: { employeeId: review.employeeId } });
    },
    onError: async (error) => {
      if (error instanceof DuplicateReviewError) {
        await queryClient.invalidateQueries({ queryKey: ["reviews"] });
        toast.error("This person already has a review this month", {
          description: "Edit the existing review instead.",
        });
      } else {
        toast.error("The review was not saved", { description: error.message });
      }
    },
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setAttempted(true);
    const complete = DIMENSIONS.every((d) => scores[d.key] !== null);
    if (!selected || !complete || length < COMMENT_MIN || length > COMMENT_MAX) {
      toast.error("The review is not ready to submit", {
        description: "Check the fields marked below.",
      });
      return;
    }
    mutation.mutate();
  };

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="flex min-w-0 flex-col gap-8 lg:col-start-1">
        <fieldset disabled={disabled} className="flex min-w-0 flex-col gap-7 disabled:opacity-60">
          <legend className="sr-only">Scores</legend>
          {DIMENSIONS.map((d) => {
            const error = scoreError(d.key);
            return (
              <div key={d.key} className="flex flex-col gap-2.5">
                <div className="flex flex-col gap-0.5">
                  <Label id={`label-${d.key}`}>{d.label}</Label>
                  <Text size="caption" tone="muted">
                    {DIMENSION_HINTS[d.key]}
                  </Text>
                </div>
                <RatingScale
                  aria-labelledby={`label-${d.key}`}
                  value={scores[d.key]}
                  disabled={disabled}
                  onValueChange={(value) => setScores((current) => ({ ...current, [d.key]: value }))}
                  {...(error ? { "aria-invalid": true, "aria-describedby": `error-${d.key}` } : {})}
                />
                {error ? (
                  <p id={`error-${d.key}`} className="text-caption text-destructive">
                    {error}
                  </p>
                ) : null}
              </div>
            );
          })}
        </fieldset>

        <div className="flex flex-col gap-3">
          <Field
            label="Comment"
            {...(commentError
              ? { error: commentError }
              : { hint: "Name the work, say what went well, and give one next step." })}
          >
            <Textarea
              rows={6}
              disabled={disabled}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={
                selected
                  ? `What did ${firstName(selected.employee.name)} do this month, and what should change next month?`
                  : "Choose a person to start writing."
              }
            />
          </Field>
          <p
            className={cn(
              "-mt-1 self-end text-caption tabular-nums",
              length > COMMENT_MAX ? "text-destructive" : "text-muted-foreground",
            )}
            aria-live="polite"
          >
            {length} / {COMMENT_MAX} characters
          </p>
          <ReviewCoach
            disabled={disabled}
            input={{
              comment,
              employeeName: selected?.employee.name ?? "",
              month: CURRENT_MONTH,
              scores: Object.fromEntries(
                DIMENSIONS.flatMap((d) => (scores[d.key] ? [[d.key, scores[d.key]]] : [])),
              ),
            }}
            onAccept={setComment}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
          <Button type="submit" size="lg" disabled={disabled} loading={mutation.isPending}>
            {existing ? "Save changes" : "Submit review"}
          </Button>
          {selected ? (
            <Button asChild variant="ghost" size="lg">
              <Link to="/team/$employeeId" params={{ employeeId: selected.employee.id }}>
                Cancel
              </Link>
            </Button>
          ) : null}
        </div>
      </form>

      <ReviewPreview selected={selected} scores={scores} comment={comment} />
    </>
  );
}

function ReviewPreview({
  selected,
  scores,
  comment,
}: {
  selected: EmployeeSummary | null;
  scores: Draft;
  comment: string;
}) {
  const chosen = DIMENSIONS.flatMap((d) => (scores[d.key] ? [scores[d.key] as number] : []));
  const average = chosen.length === 3 ? chosen.reduce((sum, v) => sum + v, 0) / 3 : null;
  return (
    <aside aria-label="Preview" className="lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:sticky lg:top-8">
      <Card className="flex flex-col gap-5 p-5">
        <Text size="overline" tone="muted">
          Preview · what {selected ? firstName(selected.employee.name) : "they"} will see
        </Text>
        {selected ? (
          <Person employee={selected.employee} detail={`${formatMonth(CURRENT_MONTH)} check-in`} />
        ) : (
          <Text size="ui" tone="muted">
            Choose a person to see their review take shape.
          </Text>
        )}
        <dl className="flex flex-col border-y border-border">
          {DIMENSIONS.map((d) => {
            const value = scores[d.key];
            return (
              <div key={d.key} className="flex items-baseline justify-between gap-4 border-b border-border py-2.5 last:border-0">
                <dt className="text-ui text-muted-foreground">{d.label}</dt>
                <dd className="text-right text-ui">
                  {value ? (
                    <>
                      <span className="font-medium tabular-nums">{value}</span>
                      <span className="text-muted-foreground"> · {SCORE_LABELS[value as Score]}</span>
                    </>
                  ) : (
                    <span className="text-muted-foreground">Not scored</span>
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
        <div className="flex items-baseline justify-between gap-4">
          <Text size="ui" tone="muted">
            Overall
          </Text>
          <span className="font-display text-h2 tabular-nums">{average ? score(average) : "–"}</span>
        </div>
        <Text className={cn("text-pretty whitespace-pre-wrap", comment.trim() ? "" : "text-muted-foreground")}>
          {comment.trim() || "The comment will appear here as you write it."}
        </Text>
      </Card>
    </aside>
  );
}
