import * as React from "react";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { aiService } from "@/services/aiService";
import { CURRENT_MONTH } from "@/services/config";
import { employeesService } from "@/services/employeesService";
import { reviewsService } from "@/services/reviewsService";
import { summarise, summariseTeam } from "@/services/scoring";

/** All screens read data through these — never from the services directly. */
export const teamQuery = queryOptions({
  queryKey: ["employees", "team"],
  queryFn: () => employeesService.listTeam(),
  staleTime: Infinity,
});

export const employeeQuery = (id: string) =>
  queryOptions({
    queryKey: ["employees", id],
    queryFn: () => employeesService.getById(id),
    staleTime: Infinity,
  });

export const reviewsQuery = queryOptions({
  queryKey: ["reviews", "all"],
  queryFn: () => reviewsService.list(),
});

export const employeeReviewsQuery = (id: string) =>
  queryOptions({
    queryKey: ["reviews", "employee", id],
    queryFn: () => reviewsService.listForEmployee(id),
  });

export const teamInsightQuery = queryOptions({
  queryKey: ["reviews", "insight", "team"],
  queryFn: () => aiService.getTeamInsight(),
  staleTime: Infinity,
});

export const employeeInsightQuery = (id: string) =>
  queryOptions({
    queryKey: ["reviews", "insight", id],
    queryFn: () => aiService.getEmployeeInsight(id),
    staleTime: Infinity,
  });

/** The whole team with their computed averages, trends and status. */
export function useTeamSummaries() {
  const team = useQuery(teamQuery);
  const reviews = useQuery(reviewsQuery);
  const summaries = React.useMemo(
    () => (team.data && reviews.data ? summariseTeam(team.data, reviews.data, CURRENT_MONTH) : null),
    [team.data, reviews.data],
  );
  return { summaries, reviews: reviews.data ?? null, isLoading: summaries === null };
}

/** One person with their computed summary. `summary` is null while loading or if not found. */
export function useEmployeeSummary(id: string) {
  const employee = useQuery(employeeQuery(id));
  const reviews = useQuery(employeeReviewsQuery(id));
  const summary = React.useMemo(
    () => (employee.data && reviews.data ? summarise(employee.data, reviews.data, CURRENT_MONTH) : null),
    [employee.data, reviews.data],
  );
  return {
    summary,
    isLoading: employee.isLoading || reviews.isLoading,
    notFound: employee.isSuccess && employee.data === null,
  };
}
