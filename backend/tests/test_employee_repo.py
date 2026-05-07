from __future__ import annotations
import uuid
from datetime import datetime, timezone
import pytest
from app.models.employee import Employee
from app.repositories.employee_repo import EmployeeRepository
from app.schemas.employee import EmployeeFilters


def _make_employee(**kwargs) -> Employee:
    now = datetime.now(timezone.utc).isoformat()
    defaults = {
        "id": str(uuid.uuid4()),
        "employee_id": f"EMP-{uuid.uuid4().hex[:5].upper()}",
        "first_name": "John",
        "last_name": "Doe",
        "email": f"{uuid.uuid4().hex[:8]}@test.com",
        "job_title": "Engineer",
        "department": "Engineering",
        "country": "United States",
        "salary": 80000.0,
        "currency": "USD",
        "employment_type": "Full-time",
        "hire_date": "2022-01-01",
        "status": "Active",
        "created_at": now,
        "updated_at": now,
    }
    defaults.update(kwargs)
    return Employee(**defaults)


@pytest.mark.asyncio
async def test_create_employee_saves_to_db(db_session):
    repo = EmployeeRepository(db_session)
    emp = _make_employee()
    created = await repo.create(emp)
    assert created.id == emp.id
    assert created.email == emp.email


@pytest.mark.asyncio
async def test_find_by_id_returns_employee(db_session):
    repo = EmployeeRepository(db_session)
    emp = _make_employee()
    await repo.create(emp)
    found = await repo.find_by_id(emp.id)
    assert found is not None
    assert found.id == emp.id


@pytest.mark.asyncio
async def test_find_by_id_returns_none_for_missing(db_session):
    repo = EmployeeRepository(db_session)
    result = await repo.find_by_id("nonexistent-id")
    assert result is None


@pytest.mark.asyncio
async def test_find_all_returns_paginated_results(db_session):
    repo = EmployeeRepository(db_session)
    for _ in range(5):
        await repo.create(_make_employee())
    employees, total = await repo.find_all(EmployeeFilters(page=1, page_size=3))
    assert total == 5
    assert len(employees) == 3


@pytest.mark.asyncio
async def test_find_all_filters_by_country(db_session):
    repo = EmployeeRepository(db_session)
    await repo.create(_make_employee(country="Germany"))
    await repo.create(_make_employee(country="France"))
    employees, total = await repo.find_all(EmployeeFilters(country="Germany"))
    assert total == 1
    assert employees[0].country == "Germany"


@pytest.mark.asyncio
async def test_find_all_filters_by_status(db_session):
    repo = EmployeeRepository(db_session)
    await repo.create(_make_employee(status="Active"))
    await repo.create(_make_employee(status="Inactive"))
    employees, total = await repo.find_all(EmployeeFilters(status="Active"))
    assert total == 1
    assert employees[0].status == "Active"


@pytest.mark.asyncio
async def test_find_all_search_by_name(db_session):
    repo = EmployeeRepository(db_session)
    await repo.create(_make_employee(first_name="Alice", last_name="Wonder"))
    await repo.create(_make_employee(first_name="Bob", last_name="Builder"))
    employees, total = await repo.find_all(EmployeeFilters(search="alice"))
    assert total == 1
    assert employees[0].first_name == "Alice"


@pytest.mark.asyncio
async def test_find_all_sorts_by_salary_desc(db_session):
    repo = EmployeeRepository(db_session)
    await repo.create(_make_employee(salary=50000.0))
    await repo.create(_make_employee(salary=120000.0))
    await repo.create(_make_employee(salary=85000.0))
    employees, _ = await repo.find_all(EmployeeFilters(sort_by="salary", sort_order="desc"))
    assert employees[0].salary == 120000.0
    assert employees[-1].salary == 50000.0


@pytest.mark.asyncio
async def test_update_employee_changes_fields(db_session):
    repo = EmployeeRepository(db_session)
    emp = _make_employee(salary=70000.0)
    await repo.create(emp)
    updated = await repo.update(emp, {"salary": 95000.0})
    assert updated.salary == 95000.0


@pytest.mark.asyncio
async def test_delete_employee_removes_record(db_session):
    repo = EmployeeRepository(db_session)
    emp = _make_employee()
    await repo.create(emp)
    await repo.delete(emp)
    result = await repo.find_by_id(emp.id)
    assert result is None


@pytest.mark.asyncio
async def test_get_salary_stats_by_country_aggregates_correctly(db_session):
    repo = EmployeeRepository(db_session)
    await repo.create(_make_employee(country="UK", salary=60000.0))
    await repo.create(_make_employee(country="UK", salary=80000.0))
    await repo.create(_make_employee(country="US", salary=100000.0))
    stats = await repo.get_salary_stats_by_country()
    uk_stat = next((s for s in stats if s.country == "UK"), None)
    assert uk_stat is not None
    assert uk_stat.employee_count == 2
    assert uk_stat.min_salary == 60000.0
    assert uk_stat.max_salary == 80000.0
    assert uk_stat.avg_salary == 70000.0


@pytest.mark.asyncio
async def test_get_salary_by_job_title_filters_by_country(db_session):
    repo = EmployeeRepository(db_session)
    await repo.create(_make_employee(country="India", job_title="Engineer", salary=50000.0))
    await repo.create(_make_employee(country="India", job_title="Manager", salary=90000.0))
    await repo.create(_make_employee(country="USA", job_title="Engineer", salary=120000.0))
    stats = await repo.get_salary_by_job_title("India")
    assert len(stats) == 2
    assert all(s.job_title in ["Engineer", "Manager"] for s in stats)


@pytest.mark.asyncio
async def test_get_overview_stats_returns_correct_totals(db_session):
    repo = EmployeeRepository(db_session)
    await repo.create(_make_employee(salary=60000.0, status="Active"))
    await repo.create(_make_employee(salary=90000.0, status="Active"))
    await repo.create(_make_employee(salary=120000.0, status="Inactive"))
    stats = await repo.get_overview_stats()
    assert stats.total_employees == 3
    assert stats.active_employees == 2
    assert stats.min_salary == 60000.0
    assert stats.max_salary == 120000.0
    assert stats.total_payroll == 270000.0
