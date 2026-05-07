from __future__ import annotations
from pydantic import BaseModel


class OverviewStats(BaseModel):
    total_employees: int
    active_employees: int
    avg_salary: float
    min_salary: float
    max_salary: float
    total_payroll: float
    countries_count: int
    departments_count: int


class CountrySalaryStats(BaseModel):
    country: str
    employee_count: int
    avg_salary: float
    min_salary: float
    max_salary: float
    total_payroll: float


class JobTitleSalaryStats(BaseModel):
    job_title: str
    employee_count: int
    avg_salary: float
    min_salary: float
    max_salary: float


class DepartmentStats(BaseModel):
    department: str
    employee_count: int
    avg_salary: float
    min_salary: float
    max_salary: float


class HeadcountByStatus(BaseModel):
    status: str
    count: int


class DashboardExtras(BaseModel):
    highest_paid_job_title: str
    largest_department: str
    newest_hire_name: str
    newest_hire_date: str
