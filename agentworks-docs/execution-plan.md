# Execution Plan — Take Ownership Web Shop

## Selected Stages (Lean)
| Stage | Status | Rationale |
|---|---|---|
| Workspace Scan | Done | Verified `docs/`, `seed/`, and `.kiro/steering/`. |
| Requirements Analysis | Done | Captured Store, Admin, rules, and bonus extras at Lean depth. |
| Delivery Planning | Done | Fixed stack in `docs/TECH_STACK.md`; single unit of work. |
| User Stories | Skipped | Lean mode; requirements already specify user flows. |
| Functional Design | Skipped | Entities and rules defined in `docs/requirements.md`. |
| Non-Functional Requirements | Skipped | Stack and constraints fixed in `docs/TECH_STACK.md`. |
| Infrastructure Design | Skipped | Local-only SQLite + FastAPI + Vite dev server. |
| Implementation | In Progress | Skeleton -> Backend -> Frontend -> Extras -> E2E. |
| Build and Verify | Pending | Run `npm run seed` and `npm test` (Vitest, pytest, Playwright). |

## Architecture Overview
```text
[React + Vite (frontend/)] --HTTP/JSON (/api, /images)--> [FastAPI (backend/)] --> [SQLite (SQLAlchemy Core)]
```

## Implementation Order
1. Root `package.json`, `pyproject.toml`, `playwright.config.ts`, `backend/` skeleton & `seed.py`.
2. Backend rules (`shipping`, `stock`), SQLAlchemy Core tables, FastAPI routes, and `pytest` unit tests.
3. Frontend shared components (`Header`, `GradeBadge`, `BatteryBar`, `money`), Store pages, Admin pages, and `Vitest` unit tests.
4. Playwright E2E checkout test in `e2e/` and `SUBMISSION.md`.

## Success Criteria
All 8 criteria in `docs/requirements.md` verified via `npm run seed`, `npm test`, and live browser inspection.
