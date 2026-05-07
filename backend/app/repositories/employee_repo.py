from __future__ import annotations
import math
from typing import Optional
from sqlalchemy import func, select, distinct
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.employee import Employee
from app.schemas.employee import EmployeeFilters
from app.schemas.insights import (
    CountrySalaryStats,
    DashboardExtras,
    DepartmentStats,
    HeadcountByStatus,
    JobTitleSalaryStats,
    OverviewStats,
)

_SORTABLE_COLUMNS: dict[str, object] = {
    "first_name": Employee.first_name,
    "last_name": Employee.last_name,
    "salary": Employee.salary,
    "job_title": Employee.job_title,
    "country": Employee.country,
    "hire_date": Employee.hire_date,
    "created_at": Employee.created_at,
    "employee_id": Employee.employee_id,
}


class EmployeeRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def find_all(self, filters: EmployeeFilters) -> tuple[list[Employee], int]:
        base_where = []

        if filters.search:
            pattern = f"%{filters.search}%"
            base_where.append(
                Employee.first_name.ilike(pattern)
                | Employee.last_name.ilike(pattern)
                | Employee.email.ilike(pattern)
                | Employee.job_title.ilike(pattern)
                | Employee.employee_id.ilike(pattern)
            )
        if filters.country:
            base_where.append(Employee.country == filters.country)
        if filters.department:
            base_where.append(Employee.department == filters.department)
        if filters.job_title:
            base_where.append(Employee.job_title == filters.job_title)
        if filters.status:
            base_where.append(Employee.status == filters.status)
        if filters.employment_type:
            base_where.append(Employee.employment_type == filters.employment_type)

        count_q = select(func.count(Employee.id))
        if base_where:
            for cond in base_where:
                count_q = count_q.where(cond)
        total_result = await self._session.execute(count_q)
        total = total_result.scalar() or 0

        sort_col = _SORTABLE_COLUMNS.get(filters.sort_by, Employee.created_at)
        order_expr = sort_col.desc() if filters.sort_order == "desc" else sort_col.asc()  # type: ignore[union-attr]

        data_q = select(Employee)
        if base_where:
            for cond in base_where:
                data_q = data_q.where(cond)
        data_q = data_q.order_by(order_expr)
        data_q = data_q.offset((filters.page - 1) * filters.page_size).limit(filters.page_size)

        result = await self._session.execute(data_q)
        return list(result.scalars().all()), total

    async def find_by_id(self, employee_id: str) -> Optional[Employee]:
        result = await self._session.execute(
            select(Employee).where(Employee.id == employee_id)
        )
        return result.scalar_one_or_none()

    async def find_by_email(self, email: str) -> Optional[Employee]:
        result = await self._session.execute(
            select(Employee).where(Employee.email == email)
        )
        return result.scalar_one_or_none()

    async def get_max_employee_sequence(self) -> int:
        result = await self._session.execute(select(func.max(Employee.employee_id)))
        max_id: Optional[str] = result.scalar_one_or_none()
        if not max_id:
            return 0
        try:
            return int(max_id.split("-")[1])
        except (IndexError, ValueError):
            return 0

    async def create(self, employee: Employee) -> Employee:
        self._session.add(employee)
        await self._session.commit()
        await self._session.refresh(employee)
        return employee

    async def update(self, employee: Employee, updates: dict) -> Employee:
        for key, value in updates.items():
            setattr(employee, key, value)
        await self._session.commit()
        await self._session.refresh(employee)
        return employee

    async def delete(self, employee: Employee) -> None:
        await self._session.delete(employee)
        await self._session.commit()

    async def get_overview_stats(self) -> OverviewStats:
        result = await self._session.execute(
            select(
                func.count(Employee.id).label("total"),
                func.count(Employee.id).filter(Employee.status == "Active").label("active"),
                func.avg(Employee.salary).label("avg_salary"),
                func.min(Employee.salary).label("min_salary"),
                func.max(Employee.salary).label("max_salary"),
                func.sum(Employee.salary).label("total_payroll"),
                func.count(distinct(Employee.country)).label("countries"),
                func.count(distinct(Employee.department)).label("departments"),
            )
        )
        row = result.one()
        return OverviewStats(
            total_employees=row.total or 0,
            active_employees=row.active or 0,
            avg_salary=round(row.avg_salary or 0.0, 2),
            min_salary=round(row.min_salary or 0.0, 2),
            max_salary=round(row.max_salary or 0.0, 2),
            total_payroll=round(row.total_payroll or 0.0, 2),
            countries_count=row.countries or 0,
            departments_count=row.departments or 0,
        )

    async def get_salary_stats_by_country(self) -> list[CountrySalaryStats]:
        result = await self._session.execute(
            select(
                Employee.country,
                func.count(Employee.id).label("employee_count"),
                func.avg(Employee.salary).label("avg_salary"),
                func.min(Employee.salary).label("min_salary"),
                func.max(Employee.salary).label("max_salary"),
                func.sum(Employee.salary).label("total_payroll"),
            )
            .group_by(Employee.country)
            .order_by(func.avg(Employee.salary).desc())
        )
        return [
            CountrySalaryStats(
                country=row.country,
                employee_count=row.employee_count,
                avg_salary=round(row.avg_salary, 2),
                min_salary=round(row.min_salary, 2),
                max_salary=round(row.max_salary, 2),
                total_payroll=round(row.total_payroll, 2),
            )
            for row in result.all()
        ]

    async def get_salary_by_job_title(self, country: str) -> list[JobTitleSalaryStats]:
        result = await self._session.execute(
            select(
                Employee.job_title,
                func.count(Employee.id).label("employee_count"),
                func.avg(Employee.salary).label("avg_salary"),
                func.min(Employee.salary).label("min_salary"),
                func.max(Employee.salary).label("max_salary"),
            )
            .where(Employee.country == country)
            .group_by(Employee.job_title)
            .order_by(func.avg(Employee.salary).desc())
        )
        return [
            JobTitleSalaryStats(
                job_title=row.job_title,
                employee_count=row.employee_count,
                avg_salary=round(row.avg_salary, 2),
                min_salary=round(row.min_salary, 2),
                max_salary=round(row.max_salary, 2),
            )
            for row in result.all()
        ]

    async def get_salary_by_department(self, country: Optional[str] = None) -> list[DepartmentStats]:
        q = select(
            Employee.department,
            func.count(Employee.id).label("employee_count"),
            func.avg(Employee.salary).label("avg_salary"),
            func.min(Employee.salary).label("min_salary"),
            func.max(Employee.salary).label("max_salary"),
        ).group_by(Employee.department).order_by(func.avg(Employee.salary).desc())
        if country:
            q = q.where(Employee.country == country)
        result = await self._session.execute(q)
        return [
            DepartmentStats(
                department=row.department,
                employee_count=row.employee_count,
                avg_salary=round(row.avg_salary, 2),
                min_salary=round(row.min_salary, 2),
                max_salary=round(row.max_salary, 2),
            )
            for row in result.all()
        ]

    async def get_top_earners(self, limit: int = 10) -> list[Employee]:
        result = await self._session.execute(
            select(Employee).order_by(Employee.salary.desc()).limit(limit)
        )
        return list(result.scalars().all())

    async def get_headcount_by_status(self) -> list[HeadcountByStatus]:
        result = await self._session.execute(
            select(Employee.status, func.count(Employee.id).label("count")).group_by(Employee.status)
        )
        return [HeadcountByStatus(status=row.status, count=row.count) for row in result.all()]

    async def get_dashboard_extras(self) -> DashboardExtras:
        title_result = await self._session.execute(
            select(Employee.job_title, func.avg(Employee.salary).label("avg_sal"))
            .group_by(Employee.job_title)
            .order_by(func.avg(Employee.salary).desc())
            .limit(1)
        )
        title_row = title_result.one_or_none()

        dept_result = await self._session.execute(
            select(Employee.department, func.count(Employee.id).label("cnt"))
            .group_by(Employee.department)
            .order_by(func.count(Employee.id).desc())
            .limit(1)
        )
        dept_row = dept_result.one_or_none()

        hire_result = await self._session.execute(
            select(Employee).order_by(Employee.hire_date.desc()).limit(1)
        )
        newest = hire_result.scalar_one_or_none()

        return DashboardExtras(
            highest_paid_job_title=title_row.job_title if title_row else "",
            largest_department=dept_row.department if dept_row else "",
            newest_hire_name=f"{newest.first_name} {newest.last_name}" if newest else "",
            newest_hire_date=newest.hire_date if newest else "",
        )
