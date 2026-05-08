"use client";
import { useQuery } from "@tanstack/react-query";
import { insightsApi } from "@/lib/api";

const STALE = 5 * 60 * 1000;

export function useOverviewStats() {
  return useQuery({
    queryKey: ["insights", "overview"],
    queryFn: () => insightsApi.overview().then((r) => r.data),
    staleTime: STALE,
  });
}

export function useByCountry() {
  return useQuery({
    queryKey: ["insights", "by-country"],
    queryFn: () => insightsApi.byCountry().then((r) => r.data),
    staleTime: STALE,
  });
}

export function useByJobTitle(country: string) {
  return useQuery({
    queryKey: ["insights", "by-job-title", country],
    queryFn: () => insightsApi.byJobTitle(country).then((r) => r.data),
    enabled: Boolean(country),
    staleTime: STALE,
  });
}

export function useByDepartment(country?: string) {
  return useQuery({
    queryKey: ["insights", "by-department", country],
    queryFn: () => insightsApi.byDepartment(country).then((r) => r.data),
    staleTime: STALE,
  });
}

export function useTopEarners(limit = 10) {
  return useQuery({
    queryKey: ["insights", "top-earners", limit],
    queryFn: () => insightsApi.topEarners(limit).then((r) => r.data),
    staleTime: STALE,
  });
}

export function useHeadcountByStatus() {
  return useQuery({
    queryKey: ["insights", "headcount-by-status"],
    queryFn: () => insightsApi.headcountByStatus().then((r) => r.data),
    staleTime: STALE,
  });
}

export function useDashboardExtras() {
  return useQuery({
    queryKey: ["insights", "dashboard-extras"],
    queryFn: () => insightsApi.dashboardExtras().then((r) => r.data),
    staleTime: STALE,
  });
}
