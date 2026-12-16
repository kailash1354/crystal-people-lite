import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import { Inbox } from "@/components/icons";
import { CURRENT_MONTH, formatDate, formatMonth } from "@/services/config";
import { overall } from "@/services/scoring";
import type { Review } from "@/services/types";
import { score } from "../format";
import { ScoreChips } from "./person";

/** A person's check-ins, newest first, each with its scores and the manager's comment. */
export function ReviewHistory({ reviews, emptyHint }: { reviews: Review[]; emptyHint: string }) {
  if (reviews.length === 0) {
    return (
      <EmptyState icon={<Icon icon={Inbox} />} title="No check-ins yet" description={emptyHint} />
    );
  }
  const newestFirst = [...reviews].sort((a, b) => b.month.localeCompare(a.month));
  return (
    <Timeline>
      {newestFirst.map((review) => (
        <TimelineItem
          key={review.id}
          variant={review.month === CURRENT_MONTH ? "brand" : "neutral"}
          title={formatMonth(review.month)}
          meta={
            review.updatedAt
              ? `Edited ${formatDate(review.updatedAt)}`
              : `Submitted ${formatDate(review.createdAt)}`
          }
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <ScoreChips scores={review} />
            <Text as="span" size="caption" tone="muted">
              Overall <span className="font-medium text-foreground tabular-nums">{score(overall(review))}</span>
            </Text>
          </div>
          <Text className="max-w-2xl text-pretty">{review.comment}</Text>
        </TimelineItem>
      ))}
    </Timeline>
  );
}
