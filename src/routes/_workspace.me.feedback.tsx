import { createFileRoute } from "@tanstack/react-router";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/app/components/layout";
import { ReviewHistory } from "@/app/components/review-history";
import { useEmployeeSummary } from "@/app/queries";
import { useCurrentUser } from "@/app/session";

export const Route = createFileRoute("/_workspace/me/feedback")({
  head: () => ({
    meta: [
      { title: "My feedback — Crystal People Lite" },
      { name: "description", content: "Every monthly comment from your manager, with the scores that went with it." },
      { property: "og:title", content: "My feedback — Crystal People Lite" },
      { property: "og:description", content: "Every monthly comment from your manager, with the scores that went with it." },
    ],
  }),
  component: FeedbackPage,
});

function FeedbackPage() {
  const user = useCurrentUser();
  const { summary } = useEmployeeSummary(user.id);
  return (
    <>
      <PageHeader
        eyebrow="My feedback"
        title="What your manager wrote"
        description="Each month's comment with the scores that went with it, newest first."
      />
      <div className="border-t border-border pt-8">
        {summary ? (
          <ReviewHistory
            reviews={summary.reviews}
            emptyHint="Your first check-in will appear here once your manager submits it."
          />
        ) : (
          <div role="status" aria-label="Loading feedback" className="flex flex-col gap-8">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col gap-3 pl-7">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-5 w-64" />
                <Skeleton className="h-3 w-full max-w-xl" />
                <Skeleton className="h-3 w-4/5 max-w-lg" />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
