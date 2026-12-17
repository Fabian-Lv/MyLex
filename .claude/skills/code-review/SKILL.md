---
name: code-review
description: >-
  Perform a structured, project-specific code review of MyLex changes covering
  architecture, security, error handling, performance, regressions, and tests.
---

# MyLex Code Review

Review code changes against `CLAUDE.md` and the existing MyLex architecture. **Do not modify application code** unless the user explicitly asks for fixes.

## Review Checklist

1. **Architectural Consistency**
   - **Backend:** Routes (`backend/app/api/routes/`) delegate business logic to `services/` and data access to `repositories/`. No raw SQLAlchemy queries in routes; no FastAPI `Request`/`Depends` in repositories or LangGraph nodes.
   - **LangGraph (`backend/app/graph/`):** Explicit `TypedDict` state, bounded retry loops (`attempt` / `max_attempts`), deterministic validation of LLM JSON outputs.
   - **Frontend (`frontend/src/`):** API calls go through `services/api.js` (`*Service.js` modules), authenticated routes use `<ProtectedRoute>`, and `detectLoaderMode` in `api.js` is updated if new AI/evaluation endpoints are added.

2. **Security & Auth**
   - User-scoped endpoints enforce `Depends(get_current_user)` and ownership checks.
   - Quota-gated endpoints use `require_limit(...)` and increment usage only after success.
   - No secrets, `.env` values, `ADMIN_API_KEY`, or tokens hardcoded or logged.
   - CORS, security headers, and rate limits (`slowapi`) are preserved.

3. **Error Handling**
   - Domain errors use `app/core/exceptions.py` (`ResourceNotFoundError`, `PermissionDeniedError`, `ValidationError`, `AuthenticationError`, `ExternalServiceError`) rather than leaking raw exceptions or stack traces.
   - External calls (OpenAI, Stripe, Redis, S3, Resend) handle failures gracefully.

4. **Database & Migrations**
   - Schema changes have an Alembic migration in `backend/alembic/versions/` and new models are imported in `backend/alembic/env.py`.
   - No unreviewed destructive `DROP`/`ALTER` operations or reliance on `main.py` lifespan DDL fallbacks.

5. **Performance & Maintainability**
   - Watch for N+1 SQLAlchemy queries, missing pagination, unbounded LLM retries, duplicated logic, and unnecessary React re-renders.

6. **Testing & Regressions**
   - Backend changes have `pytest` coverage (`backend/tests/unit` or `integration`) mocking external services.
   - Frontend changes have Vitest/Testing Library coverage (`frontend/tests/`) and pass `npm run lint`, `npm test -- --run`, and `npm run build`.

7. **Documentation Synchronization**
   - Check that `README.md`, `backend/app/graph/*_FLOW.md`, `.env.example` / `backend/.env.example`, and `CLAUDE.md` are updated if the change alters features, structure, LangGraph workflows, env vars, or conventions.

## Output Format

Report findings ordered by severity (**Critical**, **High**, **Medium**, **Low**). For each finding include:
- Exact file path and line range (`path/to/file.py#L10-L25`)
- Concrete problem and potential impact (security, regression, data loss)
- Actionable fix recommendation
