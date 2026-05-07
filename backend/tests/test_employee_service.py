from __future__ import annotations
import pytest
from app.exceptions import DuplicateEmailError, EmployeeNotFoundError
from app.schemas.employee import EmployeeCreate, EmployeeUpdate
from app.services.employee_service import EmployeeService


def _create_payload(**kwargs) -> EmployeeCreate:
    defaults = {
        "first_name": "Alice",
        "last_name": "Test",
        "email": "alice.test@example.com",
        "job_title": "Engineer",
        "department": "Engineering",
        "country": "Germany",
        "salary": 85000.0,
        "currency": "USD",
        "employment_type": "Full-time",
        "hire_date": "2023-03-01",
        "status": "Active",
    }
    defaults.update(kwargs)
    return EmployeeCreate(**defaults)


@pytest.mark.asyncio
async def test_create_generates_employee_id(db_session):
    service = EmployeeService(db_session)
    result = await service.create_employee(_create_payload())
    assert result.employee_id.startswith("EMP-")
    assert len(result.employee_id) == 9


@pytest.mark.asyncio
async def test_create_raises_on_duplicate_email(db_session):
    service = EmployeeService(db_session)
    await service.create_employee(_create_payload())
    with pytest.raises(DuplicateEmailError):
        await service.create_employee(_create_payload(first_name="Bob"))


@pytest.mark.asyncio
async def test_salary_must_be_positive(db_session):
    from pydantic import ValidationError
    with pytest.raises(ValidationError):
        _create_payload(salary=-1000.0)


@pytest.mark.asyncio
async def test_update_updates_updated_at(db_session):
    service = EmployeeService(db_session)
    created = await service.create_employee(_create_payload())
    original_updated_at = created.updated_at
    updated = await service.update_employee(created.id, EmployeeUpdate(salary=90000.0))
    assert updated.salary == 90000.0
    assert updated.updated_at >= original_updated_at


@pytest.mark.asyncio
async def test_get_employee_raises_for_missing(db_session):
    service = EmployeeService(db_session)
    with pytest.raises(EmployeeNotFoundError):
        await service.get_employee("nonexistent-uuid")


@pytest.mark.asyncio
async def test_delete_employee_raises_for_missing(db_session):
    service = EmployeeService(db_session)
    with pytest.raises(EmployeeNotFoundError):
        await service.delete_employee("nonexistent-uuid")
