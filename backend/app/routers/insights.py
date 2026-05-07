from __future__ import annotations
from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_session
from app.repositories.employee_repo import EmployeeRepository
from app.schemas.employee import EmployeeResponse
from app.schemas.insights import (
    CountrySalaryStats,
    DashboardExtras,
    DepartmentStats,
    HeadcountByStatus,
    JobTitleSalaryStats,
    OverviewStats,
)
from app.auth import get_current_user

router = APIRouter(prefix="/insights", tags=["insights"], dependencies=[Depends(get_current_user)])


def _repo(session: AsyncSession = Depends(get_session)) -> EmployeeRepository:
    return EmployeeRepository(session)


@router.get("/overview", response_model=OverviewStats)
async def get_overview(repo: EmployeeRepository = Depends(_repo)) -> OverviewStats:
    return await repo.get_overview_stats()


@router.get("/by-country", response_model=list[CountrySalaryStats])
async def get_by_country(
    repo: EmployeeRepository = Depends(_repo),
) -> list[CountrySalaryStats]:
    return await repo.get_salary_stats_by_country()


@router.get("/by-job-title", response_model=list[JobTitleSalaryStats])
async def get_by_job_title(
    country: str = Query(..., description="Country to filter by"),
    repo: EmployeeRepository = Depends(_repo),
) -> list[JobTitleSalaryStats]:
    return await repo.get_salary_by_job_title(country)


@router.get("/by-department", response_model=list[DepartmentStats])
async def get_by_department(
    country: Optional[str] = Query(default=None),
    repo: EmployeeRepository = Depends(_repo),
) -> list[DepartmentStats]:
    return await repo.get_salary_by_department(country)


@router.get("/top-earners", response_model=list[EmployeeResponse])
async def get_top_earners(
    limit: int = Query(default=10, ge=1, le=100),
    repo: EmployeeRepository = Depends(_repo),
) -> list[EmployeeResponse]:
    employees = await repo.get_top_earners(limit)
    return [EmployeeResponse.model_validate(e) for e in employees]


@router.get("/headcount-by-status", response_model=list[HeadcountByStatus])
async def get_headcount_by_status(
    repo: EmployeeRepository = Depends(_repo),
) -> list[HeadcountByStatus]:
    return await repo.get_headcount_by_status()


@router.get("/dashboard-extras", response_model=DashboardExtras)
async def get_dashboard_extras(
    repo: EmployeeRepository = Depends(_repo),
) -> DashboardExtras:
    return await repo.get_dashboard_extras()
