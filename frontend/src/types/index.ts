export type EmploymentType = "Full-time" | "Part-time" | "Contract" | "Intern";
export type EmployeeStatus = "Active" | "Inactive" | "On Leave";

export interface Employee {
  id: string;
  employee_id: string;
  first_name: string;
  last_name: string;
  email: string;
  job_title: string;
  department: string;
  country: string;
  salary: number;
  currency: string;
  employment_type: EmploymentType;
  hire_date: string;
  status: EmployeeStatus;
  created_at: string;
  updated_at: string;
}

export interface EmployeeListResponse {
  data: Employee[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface EmployeeListParams {
  page?: number;
  page_size?: number;
  search?: string;
  country?: string;
  department?: string;
  job_title?: string;
  status?: string;
  employment_type?: string;
  sort_by?: string;
  sort_order?: "asc" | "desc";
}

export interface OverviewStats {
  total_employees: number;
  active_employees: number;
  avg_salary: number;
  min_salary: number;
  max_salary: number;
  total_payroll: number;
  countries_count: number;
  departments_count: number;
}

export interface CountrySalaryStats {
  country: string;
  employee_count: number;
  avg_salary: number;
  min_salary: number;
  max_salary: number;
  total_payroll: number;
}

export interface JobTitleSalaryStats {
  job_title: string;
  employee_count: number;
  avg_salary: number;
  min_salary: number;
  max_salary: number;
}

export interface DepartmentStats {
  department: string;
  employee_count: number;
  avg_salary: number;
  min_salary: number;
  max_salary: number;
}

export interface HeadcountByStatus {
  status: string;
  count: number;
}

export interface DashboardExtras {
  highest_paid_job_title: string;
  largest_department: string;
  newest_hire_name: string;
  newest_hire_date: string;
}

export interface EmployeeCreate {
  first_name: string;
  last_name: string;
  email: string;
  job_title: string;
  department: string;
  country: string;
  salary: number;
  currency: string;
  employment_type: EmploymentType;
  hire_date: string;
  status: EmployeeStatus;
}

export type EmployeeUpdate = Partial<EmployeeCreate>;
