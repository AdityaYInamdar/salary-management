from __future__ import annotations
import math
import uuid
from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from app.exceptions import DuplicateEmailError, EmployeeNotFoundError
from app.models.employee import Employee
from app.repositories.employee_repo import EmployeeRepository
from app.schemas.employee import (
    EmployeeCreate,
    EmployeeFilters,
    EmployeeListResponse,
    EmployeeResponse,
    EmployeeUpdate,
)


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class EmployeeService:
    def __init__(self, session: AsyncSession) -> None:
        self._repo = EmployeeRepository(session)

    async def list_employees(self, filters: EmployeeFilters) -> EmployeeListResponse:
        employees, total = await self._repo.find_all(filters)
        total_pages = math.ceil(total / filters.page_size) if total > 0 else 0
        return EmployeeListResponse(
            data=[EmployeeResponse.model_validate(e) for e in employees],
            total=total,
            page=filters.page,
            page_size=filters.page_size,
            total_pages=total_pages,
        )

    async def get_employee(self, employee_id: str) -> EmployeeResponse:
        employee = await self._repo.find_by_id(employee_id)
        if not employee:
            raise EmployeeNotFoundError(employee_id)
        return EmployeeResponse.model_validate(employee)

    async def create_employee(self, data: EmployeeCreate) -> EmployeeResponse:
        existing = await self._repo.find_by_email(data.email)
        if existing:
            raise DuplicateEmailError(data.email)

        seq = await self._repo.get_max_employee_sequence()
        employee_id = f"EMP-{seq + 1:05d}"
        now = _now_iso()

        employee = Employee(
            id=str(uuid.uuid4()),
            employee_id=employee_id,
            first_name=data.first_name,
            last_name=data.last_name,
            email=data.email,
            job_title=data.job_title,
            department=data.department,
            country=data.country,
            salary=data.salary,
            currency=data.currency,
            employment_type=data.employment_type,
            hire_date=data.hire_date,
            status=data.status,
            created_at=now,
            updated_at=now,
        )
        created = await self._repo.create(employee)
        return EmployeeResponse.model_validate(created)

    async def update_employee(self, employee_id: str, data: EmployeeUpdate) -> EmployeeResponse:
        employee = await self._repo.find_by_id(employee_id)
        if not employee:
            raise EmployeeNotFoundError(employee_id)

        if data.email and data.email != employee.email:
            duplicate = await self._repo.find_by_email(data.email)
            if duplicate:
                raise DuplicateEmailError(data.email)

        updates = data.model_dump(exclude_none=True)
        updates["updated_at"] = _now_iso()
        updated = await self._repo.update(employee, updates)
        return EmployeeResponse.model_validate(updated)

    async def delete_employee(self, employee_id: str) -> None:
        employee = await self._repo.find_by_id(employee_id)
        if not employee:
            raise EmployeeNotFoundError(employee_id)
        await self._repo.delete(employee)
