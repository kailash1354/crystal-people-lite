import * as React from "react";
import { Avatar, type AvatarProps } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { DIMENSIONS } from "@/services/types";
import type { DimensionKey, Employee } from "@/services/types";

const TONES = ["neutral", "brand", "ink", "outline", "accent"] as const;

/** A stable tone per person, so the same avatar looks the same everywhere. */
export function toneFor(employee: Pick<Employee, "id">) {
  const n = Number(employee.id.slice(-2));
  return TONES[(Number.isFinite(n) ? n : 0) % TONES.length] ?? "neutral";
}

export function PersonAvatar({
  employee,
  ...props
}: { employee: Pick<Employee, "id" | "name"> } & Omit<AvatarProps, "name" | "tone">) {
  return <Avatar name={employee.name} tone={toneFor(employee)} {...props} />;
}

/** Avatar with name and a line of detail — the standard way to show a person in a list. */
export function Person({
  employee,
  detail,
}: {
  employee: Pick<Employee, "id" | "name" | "title">;
  detail?: React.ReactNode;
}) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <PersonAvatar employee={employee} />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-ui font-medium text-foreground">{employee.name}</span>
        <span className="truncate text-caption text-muted-foreground">
          {detail ?? employee.title}
        </span>
      </span>
    </span>
  );
}

/** The three dimension scores of one review, as compact chips. */
export function ScoreChips({ scores }: { scores: Record<DimensionKey, number> }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {DIMENSIONS.map((d) => (
        <Badge key={d.key} variant="neutral">
          {d.short}
          <span className="tabular-nums">{scores[d.key]}</span>
        </Badge>
      ))}
    </span>
  );
}
