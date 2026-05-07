from __future__ import annotations
import pytest
from tests.conftest import employee_payload


@pytest.mark.asyncio
async def test_get_employees_returns_200(client):
    resp = await client.get("/api/employees")
    assert resp.status_code == 200
    body = resp.json()
    assert "data" in body
    assert "total" in body


@pytest.mark.asyncio
async def test_post_employee_returns_201(client):
    resp = await client.post("/api/employees", json=employee_payload())
    assert resp.status_code == 201
    body = resp.json()
    assert body["email"] == "jane.smith@test.com"
    assert body["employee_id"].startswith("EMP-")


@pytest.mark.asyncio
async def test_post_employee_duplicate_email_returns_409(client):
    await client.post("/api/employees", json=employee_payload())
    resp = await client.post("/api/employees", json=employee_payload())
    assert resp.status_code == 409


@pytest.mark.asyncio
async def test_get_employee_returns_404_for_missing(client):
    resp = await client.get("/api/employees/nonexistent-id")
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_get_employee_returns_correct_data(client):
    create_resp = await client.post("/api/employees", json=employee_payload())
    emp_id = create_resp.json()["id"]
    resp = await client.get(f"/api/employees/{emp_id}")
    assert resp.status_code == 200
    assert resp.json()["id"] == emp_id


@pytest.mark.asyncio
async def test_put_employee_updates_salary(client):
    create_resp = await client.post("/api/employees", json=employee_payload())
    emp_id = create_resp.json()["id"]
    resp = await client.put(f"/api/employees/{emp_id}", json={"salary": 120000.0})
    assert resp.status_code == 200
    assert resp.json()["salary"] == 120000.0


@pytest.mark.asyncio
async def test_delete_employee_returns_204(client):
    create_resp = await client.post("/api/employees", json=employee_payload())
    emp_id = create_resp.json()["id"]
    resp = await client.delete(f"/api/employees/{emp_id}")
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_delete_employee_returns_404_for_missing(client):
    resp = await client.delete("/api/employees/nonexistent-id")
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_insights_overview_returns_correct_structure(client):
    await client.post("/api/employees", json=employee_payload())
    resp = await client.get("/api/insights/overview")
    assert resp.status_code == 200
    body = resp.json()
    assert "total_employees" in body
    assert "avg_salary" in body
    assert "total_payroll" in body


@pytest.mark.asyncio
async def test_insights_by_country_returns_list(client):
    await client.post("/api/employees", json=employee_payload())
    resp = await client.get("/api/insights/by-country")
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


@pytest.mark.asyncio
async def test_insights_by_job_title_requires_country(client):
    resp = await client.get("/api/insights/by-job-title")
    assert resp.status_code == 422


@pytest.mark.asyncio
async def test_insights_top_earners_returns_sorted(client):
    await client.post("/api/employees", json=employee_payload(salary=50000.0, email="a@t.com"))
    await client.post("/api/employees", json=employee_payload(salary=120000.0, email="b@t.com"))
    resp = await client.get("/api/insights/top-earners?limit=2")
    assert resp.status_code == 200
    data = resp.json()
    assert data[0]["salary"] >= data[1]["salary"]
