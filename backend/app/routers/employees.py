from __future__ import annotations
from typing import Literal, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_session
from app.exceptions import DuplicateEmailError, EmployeeNotFoundError
from app.schemas.employee import (
    EmployeeCreate,
    EmployeeFilters,
    EmployeeListResponse,
    EmployeeResponse,
    EmployeeUpdate,
)
from app.services.employee_service import EmployeeService
from app.auth import get_current_user

router = APIRouter(prefix="/employees", tags=["employees"], dependencies=[Depends(get_current_user)])


def _service(session: AsyncSession = Depends(get_session)) -> EmployeeService:
    return EmployeeService(session)


@router.get("", response_model=EmployeeListResponse)
async def list_employees(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: Optional[str] = Query(default=None),
    country: Optional[str] = Query(default=None),
    department: Optional[str] = Query(default=None),
    job_title: Optional[str] = Query(default=None),
    status: Optional[str] = Query(default=None),
    employment_type: Optional[str] = Query(default=None),
    sort_by: str = Query(default="created_at"),
    sort_order: Literal["asc", "desc"] = Query(default="desc"),
    service: EmployeeService = Depends(_service),
) -> EmployeeListResponse:
    filters = EmployeeFilters(
        page=page,
        page_size=page_size,
        search=search,
        country=country,
        department=department,
        job_title=job_title,
        status=status,
        employment_type=employment_type,
        sort_by=sort_by,
        sort_order=sort_order,
    )
    return await service.list_employees(filters)


@router.post("", response_model=EmployeeResponse, status_code=status.HTTP_201_CREATED)
async def create_employee(
    data: EmployeeCreate,
    service: EmployeeService = Depends(_service),
) -> EmployeeResponse:
    try:
        return await service.create_employee(data)
    except DuplicateEmailError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc


@router.get("/{employee_id}", response_model=EmployeeResponse)
async def get_employee(
    employee_id: str,
    service: EmployeeService = Depends(_service),
) -> EmployeeResponse:
    try:
        return await service.get_employee(employee_id)
    except EmployeeNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.put("/{employee_id}", response_model=EmployeeResponse)
async def update_employee(
    employee_id: str,
    data: EmployeeUpdate,
    service: EmployeeService = Depends(_service),
) -> EmployeeResponse:
    try:
        return await service.update_employee(employee_id, data)
    except EmployeeNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except DuplicateEmailError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc


@router.delete("/{employee_id}", status_code=status.HTTP_204_NO_CONTENT, response_model=None)
async def delete_employee(
    employee_id: str,
    service: EmployeeService = Depends(_service),
) -> None:
    try:
        await service.delete_employee(employee_id)
    except EmployeeNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
