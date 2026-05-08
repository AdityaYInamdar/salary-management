import axios from "axios";
import Cookies from "js-cookie";
import type {
  CountrySalaryStats,
  DashboardExtras,
  DepartmentStats,
  Employee,
  EmployeeCreate,
  EmployeeListParams,
  EmployeeListResponse,
  EmployeeUpdate,
  HeadcountByStatus,
  JobTitleSalaryStats,
  OverviewStats,
} from "@/types";

const STORAGE_KEY = "salary_iq_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(STORAGE_KEY);
}

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEY);
      Cookies.remove("salary_iq_auth");
      window.location.replace("/login");
    }
    return Promise.reject(err);
  }
);

export async function apiLogin(username: string, password: string) {
  const form = new URLSearchParams({ username, password });
  const res = await axios.post<{ access_token: string; token_type: string; username: string }>(
    `${BASE_URL}/api/auth/login`,
    form.toString(),
    { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
  );
  return res.data;
}

export const employeeApi = {
  list: (params: EmployeeListParams) =>
    api.get<EmployeeListResponse>("/api/employees", { params }),
  get: (id: string) => api.get<Employee>(`/api/employees/${id}`),
  create: (data: EmployeeCreate) => api.post<Employee>("/api/employees", data),
  update: (id: string, data: EmployeeUpdate) =>
    api.put<Employee>(`/api/employees/${id}`, data),
  delete: (id: string) => api.delete(`/api/employees/${id}`),
};

export const insightsApi = {
  overview: () => api.get<OverviewStats>("/api/insights/overview"),
  byCountry: () => api.get<CountrySalaryStats[]>("/api/insights/by-country"),
  byJobTitle: (country: string) =>
    api.get<JobTitleSalaryStats[]>("/api/insights/by-job-title", { params: { country } }),
  byDepartment: (country?: string) =>
    api.get<DepartmentStats[]>("/api/insights/by-department", {
      params: country ? { country } : {},
    }),
  topEarners: (limit = 10) =>
    api.get<Employee[]>("/api/insights/top-earners", { params: { limit } }),
  headcountByStatus: () =>
    api.get<HeadcountByStatus[]>("/api/insights/headcount-by-status"),
  dashboardExtras: () =>
    api.get<DashboardExtras>("/api/insights/dashboard-extras"),
};
