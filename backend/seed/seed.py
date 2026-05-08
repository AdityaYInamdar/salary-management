from __future__ import annotations
import asyncio
import random
import sys
import time
import uuid
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

from sqlalchemy import insert, text
from sqlalchemy.ext.asyncio import create_async_engine

sys.path.insert(0, str(Path(__file__).parent.parent))
from app.database import Base
from app.models.employee import Employee  # noqa: F401

DATABASE_URL = "sqlite+aiosqlite:///./salary_management.db"

COUNTRIES = [
    "United States", "United Kingdom", "India", "Germany", "Canada",
    "Australia", "France", "Netherlands", "Singapore", "Brazil",
    "Japan", "Spain", "Sweden", "Poland", "Mexico",
]
COUNTRY_WEIGHTS = [25, 12, 15, 8, 7, 5, 6, 4, 4, 3, 3, 2, 2, 2, 2]

DEPARTMENTS = [
    "Engineering", "Product", "Design", "Data Science", "Marketing",
    "Sales", "Finance", "HR", "Operations", "Legal", "Customer Success",
]

JOB_TITLES: dict[str, list[str]] = {
    "Engineering": [
        "Software Engineer", "Senior Software Engineer", "Staff Engineer",
        "Principal Engineer", "Engineering Manager", "DevOps Engineer",
        "QA Engineer", "Frontend Engineer", "Backend Engineer", "Platform Engineer",
    ],
    "Product": [
        "Product Manager", "Senior Product Manager", "Director of Product",
        "Associate Product Manager", "Principal Product Manager",
    ],
    "Design": [
        "UX Designer", "Senior UX Designer", "Product Designer",
        "UI Designer", "Design Lead", "Research Designer",
    ],
    "Data Science": [
        "Data Scientist", "Senior Data Scientist", "ML Engineer",
        "Data Analyst", "Data Engineer", "Analytics Engineer",
    ],
    "Marketing": [
        "Marketing Manager", "Content Strategist", "SEO Specialist",
        "Growth Manager", "Brand Manager", "Marketing Analyst",
    ],
    "Sales": [
        "Account Executive", "Senior Account Executive", "Sales Manager",
        "Sales Development Representative", "Enterprise Account Manager",
    ],
    "Finance": [
        "Financial Analyst", "Senior Financial Analyst", "Finance Manager",
        "Accountant", "Controller", "FP&A Analyst",
    ],
    "HR": [
        "HR Generalist", "HR Manager", "Talent Acquisition Specialist",
        "People Operations Manager", "Compensation Analyst",
    ],
    "Operations": [
        "Operations Manager", "Program Manager", "Business Analyst",
        "Strategy Manager", "Operations Analyst",
    ],
    "Legal": [
        "Legal Counsel", "Senior Legal Counsel", "Paralegal",
        "Compliance Manager", "IP Attorney",
    ],
    "Customer Success": [
        "Customer Success Manager", "Senior CSM", "Customer Support Specialist",
        "Implementation Manager", "Solutions Engineer",
    ],
}

SALARY_RANGES: dict[str, tuple[int, int]] = {
    "Software Engineer": (65_000, 115_000),
    "Senior Software Engineer": (100_000, 165_000),
    "Staff Engineer": (150_000, 225_000),
    "Principal Engineer": (180_000, 290_000),
    "Engineering Manager": (140_000, 215_000),
    "DevOps Engineer": (85_000, 145_000),
    "QA Engineer": (60_000, 100_000),
    "Frontend Engineer": (70_000, 130_000),
    "Backend Engineer": (75_000, 135_000),
    "Platform Engineer": (95_000, 155_000),
    "Product Manager": (95_000, 155_000),
    "Senior Product Manager": (130_000, 195_000),
    "Director of Product": (160_000, 250_000),
    "Associate Product Manager": (75_000, 115_000),
    "Principal Product Manager": (150_000, 220_000),
    "UX Designer": (65_000, 110_000),
    "Senior UX Designer": (100_000, 155_000),
    "Product Designer": (80_000, 135_000),
    "UI Designer": (60_000, 100_000),
    "Design Lead": (120_000, 175_000),
    "Research Designer": (85_000, 130_000),
    "Data Scientist": (90_000, 145_000),
    "Senior Data Scientist": (130_000, 190_000),
    "ML Engineer": (115_000, 180_000),
    "Data Analyst": (65_000, 105_000),
    "Data Engineer": (95_000, 155_000),
    "Analytics Engineer": (90_000, 145_000),
    "Marketing Manager": (70_000, 120_000),
    "Content Strategist": (55_000, 90_000),
    "SEO Specialist": (50_000, 85_000),
    "Growth Manager": (80_000, 130_000),
    "Brand Manager": (65_000, 110_000),
    "Marketing Analyst": (55_000, 90_000),
    "Account Executive": (60_000, 120_000),
    "Senior Account Executive": (90_000, 160_000),
    "Sales Manager": (85_000, 150_000),
    "Sales Development Representative": (45_000, 75_000),
    "Enterprise Account Manager": (100_000, 175_000),
    "Financial Analyst": (65_000, 110_000),
    "Senior Financial Analyst": (90_000, 140_000),
    "Finance Manager": (100_000, 160_000),
    "Accountant": (55_000, 90_000),
    "Controller": (120_000, 190_000),
    "FP&A Analyst": (75_000, 125_000),
    "HR Generalist": (55_000, 85_000),
    "HR Manager": (80_000, 130_000),
    "Talent Acquisition Specialist": (60_000, 95_000),
    "People Operations Manager": (85_000, 135_000),
    "Compensation Analyst": (70_000, 115_000),
    "Operations Manager": (75_000, 130_000),
    "Program Manager": (90_000, 150_000),
    "Business Analyst": (65_000, 110_000),
    "Strategy Manager": (95_000, 155_000),
    "Operations Analyst": (55_000, 90_000),
    "Legal Counsel": (100_000, 175_000),
    "Senior Legal Counsel": (140_000, 220_000),
    "Paralegal": (50_000, 80_000),
    "Compliance Manager": (80_000, 130_000),
    "IP Attorney": (120_000, 200_000),
    "Customer Success Manager": (65_000, 105_000),
    "Senior CSM": (90_000, 140_000),
    "Customer Support Specialist": (45_000, 70_000),
    "Implementation Manager": (75_000, 120_000),
    "Solutions Engineer": (90_000, 150_000),
}

EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Intern"]
EMPLOYMENT_WEIGHTS = [75, 8, 12, 5]

STATUSES = ["Active", "Inactive", "On Leave"]
STATUS_WEIGHTS = [88, 8, 4]


def _random_hire_date() -> str:
    start = date(2015, 1, 1)
    delta = (date(2024, 12, 31) - start).days
    return (start + timedelta(days=random.randint(0, delta))).isoformat()


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _unique_email(first: str, last: str, used: set[str]) -> str:
    clean_first = first.lower().replace("'", "").replace(" ", "")
    clean_last = last.lower().replace("'", "").replace(" ", "")
    base = f"{clean_first}.{clean_last}"
    candidate = f"{base}@company.com"
    if candidate not in used:
        used.add(candidate)
        return candidate
    i = 1
    while True:
        candidate = f"{base}{i}@company.com"
        if candidate not in used:
            used.add(candidate)
            return candidate
        i += 1


async def seed() -> None:
    seed_dir = Path(__file__).parent
    first_names = (seed_dir / "first_names.txt").read_text(encoding="utf-8").strip().splitlines()
    last_names = (seed_dir / "last_names.txt").read_text(encoding="utf-8").strip().splitlines()

    print("Generating 10,000 employee records in memory...")
    records: list[dict] = []
    used_emails: set[str] = set()
    rng = random.Random(42)

    for i in range(1, 10_001):
        first = rng.choice(first_names)
        last = rng.choice(last_names)
        email = _unique_email(first, last, used_emails)
        dept = rng.choice(DEPARTMENTS)
        title = rng.choice(JOB_TITLES[dept])
        sal_min, sal_max = SALARY_RANGES.get(title, (40_000, 120_000))
        records.append(
            {
                "id": str(uuid.uuid4()),
                "employee_id": f"EMP-{i:05d}",
                "first_name": first,
                "last_name": last,
                "email": email,
                "job_title": title,
                "department": dept,
                "country": rng.choices(COUNTRIES, weights=COUNTRY_WEIGHTS)[0],
                "salary": round(rng.uniform(sal_min, sal_max), 2),
                "currency": "USD",
                "employment_type": rng.choices(EMPLOYMENT_TYPES, weights=EMPLOYMENT_WEIGHTS)[0],
                "hire_date": _random_hire_date(),
                "status": rng.choices(STATUSES, weights=STATUS_WEIGHTS)[0],
                "created_at": _now(),
                "updated_at": _now(),
            }
        )

    engine = create_async_engine(DATABASE_URL)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    t0 = time.perf_counter()
    BATCH = 500
    async with engine.begin() as conn:
        await conn.execute(text("DELETE FROM employees"))
        for start in range(0, len(records), BATCH):
            await conn.execute(insert(Employee), records[start : start + BATCH])

    elapsed = time.perf_counter() - t0
    await engine.dispose()
    print(f"Seeded {len(records):,} employees in {elapsed:.2f}s")


if __name__ == "__main__":
    asyncio.run(seed())
