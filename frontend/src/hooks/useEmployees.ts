"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { employeeApi } from "@/lib/api";
import type { EmployeeCreate, EmployeeListParams, EmployeeUpdate } from "@/types";

export const EMPLOYEES_KEY = "employees";

export function useEmployees(params: EmployeeListParams) {
  return useQuery({
    queryKey: [EMPLOYEES_KEY, params],
    queryFn: () => employeeApi.list(params).then((r) => r.data),
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });
}

export function useEmployee(id: string) {
  return useQuery({
    queryKey: [EMPLOYEES_KEY, id],
    queryFn: () => employeeApi.get(id).then((r) => r.data),
    enabled: Boolean(id),
  });
}

export function useCreateEmployee() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: EmployeeCreate) => employeeApi.create(data).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [EMPLOYEES_KEY] });
      toast.success("Employee created successfully");
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail ?? "Failed to create employee";
      toast.error(msg);
    },
  });
}

export function useUpdateEmployee() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: EmployeeUpdate }) =>
      employeeApi.update(id, data).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [EMPLOYEES_KEY] });
      toast.success("Employee updated successfully");
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail ?? "Failed to update employee";
      toast.error(msg);
    },
  });
}

export function useDeleteEmployee() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => employeeApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [EMPLOYEES_KEY] });
      toast.success("Employee deleted");
    },
    onError: () => toast.error("Failed to delete employee"),
  });
}
