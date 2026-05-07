# SalaryIQ — HR Salary Management Tool

A production-quality salary management tool for an organisation of 10,000 employees. Built for Incubyte's technical assessment.

## Tech Stack

| Layer | Choice |
|---|---|
| Backend | Python 3.12 + FastAPI |
| ORM | SQLAlchemy 2.x (async) |
| Database | SQLite (aiosqlite) |
| Migrations | Alembic |
| Frontend | Next.js 14 (App Router, TypeScript) |
| Styling | Tailwind CSS + shadcn/ui |
| Charts | Recharts |
| State | TanStack Query v5 |
| Forms | React Hook Form + Zod |
| Testing | pytest (backend), Vitest + RTL (frontend) |

## Quick Start

### Prerequisites
- Python 3.12+
- Node.js 20+
- pnpm (`npm install -g pnpm`)

### 1. Backend

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
alembic upgrade head
python -m uvicorn app.main:app --reload --port 8000
```

Backend runs at: http://localhost:8000  
API docs: http://localhost:8000/docs

### 2. Seed 10,000 Employees

```bash
# With backend venv active, from the backend/ directory:
python seed/seed.py
# Output: Seeded 10,000 employees in ~3s
```

### 3. Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

Frontend runs at: http://localhost:3000

### 4. Run Tests

```bash
# Backend tests
cd backend
pytest -v

# Frontend tests
cd frontend
pnpm test
```

## Features

### Employee Management
- Add, view, update, and delete employees
- Fields: full name, email, job title, department, country, salary, employment type, hire date, status
- Server-side pagination (20/50/100 per page)
- Search by name, email, job title, employee ID
- Filter by country, department, status, employment type
- Sort by name, salary, job title, country, hire date

### Salary Insights
- Global KPIs: min/max/avg salary, total payroll, active employees
- Salary by country: avg, min, max, headcount per country
- Salary by job title within a selected country
- Department breakdown: avg salary + headcount (composed chart)
- Top 10 earners table
- Salary distribution chart

### Dashboard
- 8 KPI cards: total employees, avg salary, monthly payroll, countries, highest paid role, largest department, active rate, newest hire
- Top 10 countries by headcount (bar chart)
- Employment type distribution (pie chart)
- Top 5 earners table

## Project Structure

```
salary-management/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI app
│   │   ├── models/           # SQLAlchemy ORM
│   │   ├── schemas/          # Pydantic request/response
│   │   ├── repositories/     # DB query layer
│   │   ├── services/         # Business logic
│   │   └── routers/          # HTTP endpoints
│   ├── alembic/              # Migrations
│   ├── tests/                # pytest test suite
│   └── seed/                 # 10K employee seeder
└── frontend/
    └── src/
        ├── app/              # Next.js pages
        ├── components/       # React components
        ├── hooks/            # TanStack Query hooks
        ├── lib/              # API client + utilities
        └── types/            # TypeScript interfaces
```

## API Reference

### Employees
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/employees` | Paginated list with filters |
| POST | `/api/employees` | Create employee |
| GET | `/api/employees/{id}` | Get single employee |
| PUT | `/api/employees/{id}` | Update employee |
| DELETE | `/api/employees/{id}` | Delete employee |

### Insights
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/insights/overview` | Global KPIs |
| GET | `/api/insights/by-country` | Salary stats per country |
| GET | `/api/insights/by-job-title?country=X` | Salary by job title in country |
| GET | `/api/insights/by-department` | Salary by department |
| GET | `/api/insights/top-earners` | Top N highest paid |
| GET | `/api/insights/headcount-by-status` | Count by status |
| GET | `/api/insights/dashboard-extras` | Dashboard KPI extras |

## Seed Script Performance

The seed script uses bulk insert with batches of 500 records:
- Generates 10,000 records in memory first (fast random generation)
- Truncates existing data (idempotent — safe to re-run)
- Inserts in 500-row batches via SQLAlchemy `executemany`
- **Target: < 5 seconds** on a typical developer machine
- Fixed random seed (`random.Random(42)`) for deterministic output
