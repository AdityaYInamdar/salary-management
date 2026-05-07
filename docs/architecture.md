# Architecture Decision Records

## Overview

SalaryIQ is a full-stack HR salary management tool built with FastAPI (Python) and Next.js (TypeScript). This document explains the key architectural decisions, trade-offs, and design rationale.

---

## Backend Architecture

### Decision 1: Repository Pattern

**What:** All database queries are isolated in `EmployeeRepository`. The `EmployeeService` depends only on the repository, not on SQLAlchemy directly.

**Why:** 
- Makes testing trivial — tests instantiate the repo with an in-memory SQLite session, no mocking needed
- Separates the "how to query" (repository) from "what business rules apply" (service)
- If we ever switch from SQLAlchemy to a different ORM, only the repository changes

**Trade-off:** Slightly more boilerplate than putting queries directly in service methods. Worth it for testability.

### Decision 2: Async SQLAlchemy + aiosqlite

**What:** The entire backend is async-first. FastAPI endpoints, SQLAlchemy queries, and session management all use `async`/`await`.

**Why:**
- FastAPI is designed for async — mixing sync and async creates thread pool blocking
- Enables high concurrency without the GIL becoming a bottleneck
- `aiosqlite` provides a non-blocking SQLite driver

**Trade-off:** Alembic doesn't support async engines, so we use a sync SQLite engine for migrations only. This is the standard approach — the production async engine is separate from the migration engine.

### Decision 3: SQLite with Full Indexes

**What:** SQLite with explicit indexes on all filter/sort columns (country, job_title, department, status, salary).

**Why:**
- SQLite is sufficient for 10,000 employees — the spec explicitly suggests it
- Indexes ensure filter and sort queries stay under 5ms even at full scale
- All aggregate queries (SUM, AVG, MIN, MAX) use SQL-level GROUP BY — never Python-level aggregation

**Trade-off:** SQLite doesn't support concurrent writes well. For a real production deployment with multiple writers, PostgreSQL would be the correct choice. SQLite is appropriate for this assessment scope.

### Decision 4: Pydantic for All API Boundaries

**What:** Every endpoint receives a `Pydantic` schema (EmployeeCreate, EmployeeUpdate) and returns a Pydantic schema (EmployeeResponse). No raw dicts cross the API boundary.

**Why:**
- Automatic validation with meaningful error messages
- Auto-generated OpenAPI documentation
- Type safety between layers

### Decision 5: Server-Side Pagination Always

**What:** The `GET /api/employees` endpoint never returns more than `page_size` records (max 100). Insights endpoints return aggregated data, never raw rows.

**Why:** With 10,000 employees, returning all rows to the frontend would be 10,000 × ~200 bytes ≈ 2MB per request. Server-side pagination keeps responses under 50KB.

---

## Frontend Architecture

### Decision 6: TanStack Query for Server State

**What:** All API calls are managed through TanStack Query hooks (`useEmployees`, `useInsights`, etc.). No Redux or Zustand for server data.

**Why:**
- Handles loading/error/success states automatically
- Automatic cache invalidation after mutations (create/update/delete refreshes the list)
- Deduplicates in-flight requests
- `staleTime` configuration reduces redundant API calls (insights cached 5 min, employees 30 sec)

### Decision 7: shadcn/ui as Component Library

**What:** shadcn/ui components (Button, Card, Badge, Select, etc.) copied directly into the source code, built on Radix UI primitives + Tailwind.

**Why:**
- Components are fully owned — no dependency on a third-party package version
- Radix UI handles accessibility (keyboard navigation, ARIA, focus trapping) correctly out of the box
- Pairs perfectly with Tailwind CSS for customisation
- No global CSS conflicts

**Trade-off:** More initial setup than importing from a pre-built library like MUI or Ant Design. The payoff is full control and no bundle bloat from unused components.

### Decision 8: Server-Side Filtering and Sorting

**What:** All search, filter, and sort operations are sent as query parameters to the API. The frontend never filters a local array.

**Why:** With 10,000 employees, client-side filtering of the full dataset would require fetching all records (too slow and too much data). Server-side filtering via SQL WHERE clauses with indexes is orders of magnitude faster.

### Decision 9: TanStack Table (Headless) for the Employee Table

**What:** TanStack Table v8 manages table state (column definitions, row models) while the rendering is done with plain HTML `<table>` styled with Tailwind.

**Why:**
- Headless — full control over rendering
- Handles complex column definitions cleanly
- Works seamlessly with server-side pagination and sorting (manual mode)

---

## Seed Script Design

### Decision 10: Bulk Insert with 500-row Batches

**What:** The seed script generates all 10,000 records in Python memory first, then inserts them in batches of 500 using SQLAlchemy's `executemany`.

**Why:**
- Generating records first (no DB calls) is extremely fast
- SQLite has a default parameter limit of ~32,766 per query; batches of 500 rows × ~15 columns = 7,500 parameters — safely within limits
- A single transaction for all batches ensures atomicity
- `DELETE FROM employees` before insert makes it idempotent (safe to re-run)

**Trade-off:** Upsert (INSERT OR REPLACE) would be more elegant for idempotency, but DELETE + INSERT is simpler and faster for a full re-seed.

### Decision 11: Realistic Salary Ranges by Job Title

**What:** Each job title has a realistic salary range (e.g., "Staff Engineer": $150K–$225K, "Intern": $40K–$60K). Country weights reflect actual tech industry distribution.

**Why:** The HR Manager will use this data for salary benchmarking. Random salary data in the range $0–$10M would make the insights page meaningless. Realistic data makes the analytics genuinely useful for demo purposes.

---

## Design System

### Colors
- **Primary brand**: Indigo (#4F46E5 / #6366F1) — professional, technology-forward
- **Sidebar**: Dark indigo (#312E81) — creates clear visual hierarchy between navigation and content
- **Success**: Emerald (#10B981) — active status, positive trends
- **Warning**: Amber (#F59E0B) — on leave, contract type
- **Danger**: Red (#EF4444) — inactive status, destructive actions

### Layout
Fixed sidebar (240px) + scrollable main content area. On mobile, sidebar collapses (implemented via CSS `ml-60` on the main content — for a full mobile implementation, a hamburger drawer would be added).

---

## Performance Characteristics

| Operation | Expected latency |
|---|---|
| `GET /api/employees` (page 1, no filters) | < 20ms |
| `GET /api/employees` (with country filter) | < 10ms (indexed) |
| `GET /api/insights/overview` | < 30ms (single aggregate query) |
| `GET /api/insights/by-country` | < 50ms (GROUP BY on 10K rows) |
| Seed script (10,000 rows) | < 5 seconds |
| Frontend initial load | < 2s (code split by route) |
| Table filter (debounced) | 300ms debounce → < 20ms API |

---

## What Would Change for Production

1. **Database**: Replace SQLite with PostgreSQL for concurrent writes and better analytics query performance
2. **Authentication**: Add JWT-based auth (FastAPI Users or Auth0) — HR data is sensitive
3. **Audit log**: Track who changed what salary and when — critical for compliance
4. **Currency conversion**: Store salaries in local currency, convert to USD for comparisons using a live FX API
5. **Export**: CSV/Excel export of filtered employee lists
6. **Soft deletes**: Instead of hard delete, set `deleted_at` timestamp and filter it everywhere
7. **HTTPS + CORS**: Lock CORS to the actual production domain, not `localhost`
