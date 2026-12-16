import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Progress } from "@/components/ui/progress";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toaster";
import { Check, Info, Sparkles, X } from "@/components/icons";
import { aiService } from "@/services/aiService";
import type { CoachInput } from "@/services/aiService";
import type { Scores } from "@/services/types";
import { CoachWriting, Typed } from "./components/insight";
import { diffWords } from "./diff";

type Suggestion =
  | { state: "idle" }
  | { state: "writing"; kind: "improve" | "draft" }
  | { state: "ready"; kind: "improve" | "draft"; before: string; text: string };

const METERS = [
  ["specificity", "Specificity"],
  ["constructiveness", "Constructiveness"],
  ["balance", "Balance"],
] as const;

const levelOf = (value: number) => (value >= 70 ? "Strong" : value >= 40 ? "Fair" : "Thin");

function useDebounced<T>(value: T, delay: number) {
  const [debounced, setDebounced] = React.useState(value);
  React.useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

/**
 * The AI Review Coach: checks the comment as it is written, drafts one from
 * the scores, and offers a rewrite the manager can accept or discard.
 */
export function ReviewCoach({
  input,
  disabled,
  onAccept,
}: {
  input: CoachInput;
  disabled: boolean;
  onAccept: (text: string) => void;
}) {
  const [suggestion, setSuggestion] = React.useState<Suggestion>({ state: "idle" });
  const debounced = useDebounced(input.comment, 350);
  const quality = useQuery({
    queryKey: ["coach", "quality", debounced],
    queryFn: () => aiService.analyzeComment(debounced),
    enabled: debounced.trim().length > 0,
    placeholderData: (previous) => previous,
    staleTime: Infinity,
  });
  const hasComment = input.comment.trim().length > 0;
  const { outputQuality, attendance, teamwork } = input.scores;
  const allScores: Scores | null =
    outputQuality && attendance && teamwork ? { outputQuality, attendance, teamwork } : null;
  const busy = suggestion.state === "writing";

  const run = async (kind: "improve" | "draft") => {
    const before = input.comment;
    setSuggestion({ state: "writing", kind });
    try {
      const text =
        kind === "draft" && allScores
          ? await aiService.draftFromScores({ ...input, scores: allScores })
          : await aiService.improveComment(input);
      setSuggestion({ state: "ready", kind, before, text });
    } catch {
      setSuggestion({ state: "idle" });
      toast.error("The coach could not write a suggestion", { description: "Try again in a moment." });
    }
  };

  const accept = () => {
    if (suggestion.state !== "ready") return;
    onAccept(suggestion.text);
    setSuggestion({ state: "idle" });
    toast.success(suggestion.kind === "draft" ? "Draft added to the comment" : "Rewrite applied", {
      description: "Edit it so it sounds like you.",
    });
  };

  const discard = () => {
    setSuggestion({ state: "idle" });
    toast("Suggestion discarded", { description: "Your comment is unchanged." });
  };

  return (
    <section aria-label="AI Review Coach" className="flex flex-col gap-5 rounded-lg border border-border bg-card p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-overline font-medium text-brand uppercase">
          <Icon icon={Sparkles} size="sm" />
          AI Review Coach
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={disabled || busy || !allScores}
            onClick={() => void run("draft")}
            title={allScores ? undefined : "Choose all three scores first"}
          >
            Generate draft from scores
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={disabled || busy || input.comment.trim().length < 8}
            onClick={() => void run("improve")}
          >
            <Icon icon={Sparkles} />
            Improve with AI
          </Button>
        </div>
      </div>

      {hasComment && quality.data ? (
        <div className="flex flex-col gap-4">
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-3">
            {METERS.map(([key, label]) => {
              const value = quality.data[key];
              return (
                <div key={key} className="flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className="text-caption text-muted-foreground">{label}</dt>
                    <dd className="text-caption font-medium">{levelOf(value)}</dd>
                  </div>
                  <Progress size="sm" value={value} aria-label={`${label}: ${levelOf(value)}`} />
                </div>
              );
            })}
          </dl>
          {quality.data.flags.length > 0 ? (
            <ul className="flex flex-col gap-2 border-t border-border pt-4">
              {quality.data.flags.map((flag) => (
                <li key={`${flag.phrase ?? ""}${flag.advice}`} className="flex items-start gap-2 text-ui">
                  <Icon icon={Info} size="sm" className="mt-0.5 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    {flag.phrase ? (
                      <>
                        <Badge variant="warning" className="mr-1.5 align-baseline">
                          “{flag.phrase}”
                        </Badge>
                        is vague.{" "}
                      </>
                    ) : null}
                    {flag.advice}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <Text size="ui" tone="muted" className="flex items-center gap-2 border-t border-border pt-4">
              <Icon icon={Check} size="sm" className="text-success" />
              Specific, constructive and balanced. Nothing to flag.
            </Text>
          )}
        </div>
      ) : (
        <Text size="ui" tone="muted">
          {allScores
            ? "Start writing, or generate a draft from the three scores. The coach checks the comment as you type."
            : "Choose the three scores to generate a draft, or start writing. The coach checks the comment as you type."}
        </Text>
      )}

      <AnimatePresence initial={false}>
        {suggestion.state !== "idle" ? (
          <motion.div
            key={suggestion.state}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-4 rounded-md bg-muted p-4">
              {suggestion.state === "writing" ? (
                <CoachWriting
                  label={suggestion.kind === "draft" ? "Drafting from the scores" : "Rewriting your comment"}
                />
              ) : (
                <>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-ui font-medium">
                      {suggestion.kind === "draft" ? "Draft from scores" : "Suggested rewrite"}
                    </p>
                    {suggestion.before.trim() ? (
                      <Text size="caption" tone="muted">
                        <ins className="rounded-sm bg-success-subtle px-1 text-success no-underline">added</ins>{" "}
                        <del className="rounded-sm bg-destructive-subtle px-1 text-destructive">removed</del>
                      </Text>
                    ) : null}
                  </div>
                  <p className="text-body text-pretty" aria-live="polite">
                    {suggestion.before.trim() ? (
                      diffWords(suggestion.before, suggestion.text).map((part, index) =>
                        part.type === "added" ? (
                          <ins key={index} className="rounded-sm bg-success-subtle px-0.5 text-success no-underline">
                            {part.text}{" "}
                          </ins>
                        ) : part.type === "removed" ? (
                          <del key={index} className="rounded-sm bg-destructive-subtle px-0.5 text-destructive">
                            {part.text}{" "}
                          </del>
                        ) : (
                          <span key={index}>{part.text} </span>
                        ),
                      )
                    ) : (
                      <Typed text={suggestion.text} />
                    )}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="brand" size="sm" onClick={accept}>
                      <Icon icon={Check} />
                      Accept
                    </Button>
                    <Button variant="ghost" size="sm" onClick={discard}>
                      <Icon icon={X} />
                      Discard
                    </Button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
