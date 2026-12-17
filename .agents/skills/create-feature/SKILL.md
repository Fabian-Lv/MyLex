---
name: create-feature
description: >-
  Standardized end-to-end workflow for implementing new features in MyLex
  across FastAPI, LangGraph, Alembic, and React while preserving architecture.
---

# MyLex Feature Implementation Workflow

Follow these steps in order when implementing a new feature. Preserve existing architecture and avoid unrelated refactoring.

## Workflow

1. **Understand the Requirement**
   - Clarify scope, user roles/quotas, API contracts, and UI expectations before editing.

2. **Inspect Related Code**
   - Locate existing routes (`backend/app/api/routes/`), services (`backend/app/services/`), repositories (`backend/app/repositories/`), schemas (`backend/app/schemas/`), models (`backend/app/models/`), and frontend pages/services (`frontend/src/pages/`, `frontend/src/services/`).

3. **Identify Affected Components**
   - List every layer touched: DB/Alembic, Backend (Models → Repositories → Services → Prompts/LangGraph → Schemas → Routes → `main.py`), Frontend (Service → Context/Hook → Components/Pages → `App.jsx` → `api.js` `detectLoaderMode`), and Tests.

4. **Propose an Implementation Plan**
   - Outline the exact files to create/modify and confirm any schema or API contract changes before writing code.

5. **Identify Potential Architectural Implications**
   - Check auth (`get_current_user`), usage quotas (`require_limit`), rate limiting (`slowapi`), Alembic model registration (`alembic/env.py`), and external service mocking in tests.

6. **Implement the Feature**
   - **Backend:** Follow `Routes → Services → Repositories → Models`. Register routers in `backend/app/main.py`. Raise exceptions from `app/core/exceptions.py`. Put LLM prompts in `app/prompts/` and state machines in `app/graph/`.
   - **Frontend:** Add HTTP methods to `frontend/src/services/*Service.js` using `api.js`. Wrap authenticated pages in `<ProtectedRoute>` and `<Layout>` in `App.jsx`.

7. **Add or Update Tests**
   - **Backend:** Add unit/integration tests in `backend/tests/` using `db_session` and `client` from `conftest.py` (mock OpenAI/Stripe/S3/Redis).
   - **Frontend:** Add Vitest + Testing Library tests in `frontend/tests/`.

8. **Update Project Documentation**
   - Update `README.md`, `backend/app/graph/*_FLOW.md`, `.env.example` / `backend/.env.example`, and `CLAUDE.md` whenever the change affects features, structure, LangGraph flows, environment variables, dependencies, or conventions.

9. **Execute Validation Commands**
   - Backend (from `backend/`): `pytest`
   - Frontend (from `frontend/`): `npm run lint`, `npm test -- --run`, `npm run build`

10. **Summarize the Changes**
    - List modified/created files, schema migrations, documentation updates, test results observed, and any follow-up notes.
