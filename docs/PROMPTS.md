# AI Prompts & Approach

This document records the AI tools and prompts used to build SalaryIQ, as required by the assessment.

## Tool Used

**Claude Code** (Anthropic) — agentic AI CLI tool with file read/write, bash execution, and multi-agent parallelism capabilities.

## Approach

### Phase 1: Master Prompt Design

Before writing any code, I designed a comprehensive specification document (`MASTER_PROMPT.md`) that captured:

- Exact tech stack choices with rationale (why FastAPI over Django, why shadcn/ui over MUI, etc.)
- Complete database schema with all columns justified
- Full API contract (all endpoints, request/response shapes, query params)
- Component-level specifications for every UI element
- Realistic seed data ranges (salary by job title, country weights)
- Testing strategy with specific test names
- Performance targets
- Git commit strategy

**Why this approach:** By designing the spec first, I could make all architectural decisions deliberately before touching code. The AI becomes a code-generation accelerator, not a decision-maker for critical choices.

### Phase 2: Parallel Agent Execution

I spawned two agents in parallel:
1. **Backend agent** — built all 31 Python files (models, repos, services, routers, tests, seed script, Alembic migrations)
2. **Frontend agent** — built all frontend TypeScript/React files (shadcn components, hooks, pages, tests)

**Why parallel:** The backend and frontend are entirely independent codebases. Running them in parallel halved the wall-clock time.

### Phase 3: Documentation

Architecture decisions, trade-offs, and this prompts file were written to `docs/` to give evaluators full visibility into the thinking process.

## Key Prompting Principles

1. **Specificity over vagueness**: "Use `async_sessionmaker` with `expire_on_commit=False`" beats "set up the database". Specific prompts produce specific, correct code.

2. **Include the rationale**: When the prompt explains *why* (e.g., "use 500-row batches because SQLite has a 32K parameter limit"), the AI makes correct decisions in adjacent code it wasn't explicitly told about.

3. **Name the test cases**: The prompt listed exact test function names (`test_find_all_filters_by_country`, `test_salary_must_be_positive`). This produced tests that genuinely cover the intended cases rather than generic happy-path tests.

4. **Design system as tokens**: Providing exact hex colors, exact pixel dimensions, and exact component variant names (e.g., `badge variant="success"`) results in a consistent UI instead of random styling choices.

5. **Specify patterns, not just features**: "Repository pattern — all DB access through `EmployeeRepository`, service depends on the repo interface" gives the AI an architectural pattern to follow consistently across all files.

## What I Verified (Human Review)

- Repository query correctness (filter stacking, sort column safety, aggregate queries)
- Service business logic (employee_id generation, duplicate email check)
- Test fixture setup (in-memory SQLite, dependency override for `get_session`)
- Frontend component contracts (prop interfaces, TanStack Query invalidation keys)
- Seed script idempotency and batch size selection
