# CLAUDE.md

Project-specific instructions for **MyLex**, an English learning and **Cambridge FCE (B2 First)** exam preparation platform.

> **Scope note:** Preserve the existing architecture, patterns, and conventions unless a change is explicitly justified and requested. Do not invent tools, directories, or commands not present in this repository (e.g., `README.md` references an `extension/` directory that is not present in this workspace).

---

## 1. Technology Stack (Verified)

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Python 3.11, FastAPI, Uvicorn, SQLAlchemy 2, Alembic, Pydantic v2, `pydantic-settings`, LangGraph, OpenAI, Redis, SlowAPI, Stripe, Resend, Boto3, `python-jose`, `bcrypt<4.0.0` |
| **Database & Cache** | PostgreSQL 15 (Docker / production), Redis (token blacklist & caching), SQLite in-memory (backend tests) |
| **Frontend** | React 19, Vite 8, Tailwind CSS 4 (`@tailwindcss/postcss`), React Router 7, Framer Motion, Recharts, Axios, `@react-oauth/google`, `react-markdown`, `react-icons` |
| **Testing & Linting** | Backend: `pytest`, `pytest-asyncio`, `pytest-mock` · Frontend: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, ESLint 10 |
| **Infrastructure** | Docker Compose (`db`, `api`, `frontend`, `redis`), GitHub Actions (`.github/workflows/ci.yml`, `.github/workflows/deploy.yml`) |

---

## 2. Repository Structure

```text
Mylex/
├── backend/
│   ├── alembic/              # Alembic config (env.py) and PostgreSQL migrations (versions/)
│   ├── app/
│   │   ├── api/routes/       # FastAPI routers (*_routes.py)
│   │   ├── core/             # config.py, database.py, dependencies.py, exceptions.py, limiter.py, redis.py, security.py
│   │   ├── data/             # Seed scripts, grammar JSONs, audio/exercise assets
│   │   ├── graph/            # LangGraph workflows & flow docs (*_graph.py, *_FLOW.md)
│   │   ├── models/           # SQLAlchemy ORM models
│   │   ├── prompts/          # LLM prompt templates (ai_prompts.py, exam_prompts.py, practice_prompts.py)
│   │   ├── repositories/     # Data access layer (*_repository.py)
│   │   ├── schemas/          # Pydantic request/response schemas
│   │   ├── services/         # Business logic (core/, data/, exam/, practice/, vocabulary/)
│   │   └── main.py           # FastAPI app, lifespan, middleware, exception handlers, router registration
│   ├── tests/
│   │   ├── conftest.py       # In-memory SQLite db_session and FastAPI TestClient client fixtures
│   │   ├── unit/             # Unit tests
│   │   └── integration/      # Integration/API tests
│   ├── alembic.ini
│   ├── pytest.ini
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI components (common/, dashboard/, dictionary/, exam/, functions/, games/, grammar/, modals/, settings/, submenu/, vocabulary/)
│   │   ├── contexts/         # AuthContext, SettingsContext, VocabularyContext, AiContext
│   │   ├── hooks/            # Custom React hooks (domain-grouped)
│   │   ├── pages/            # Route views (auth/, dashboard/, exam/, games/, grammar/, public/, settings/, social/, vocabulary/, writing/)
│   │   ├── services/         # Axios instance (api.js) and domain API clients (*Service.js)
│   │   ├── styles/           # Custom CSS
│   │   ├── utils/            # Frontend helpers
│   │   └── App.jsx           # Providers, Router, Layout, global modals/loaders
│   ├── tests/                # Vitest suites (components/, pages/)
│   ├── eslint.config.js
│   ├── package.json
│   └── vite.config.js
├── storage/                  # Local storage volume mounted at /storage in Docker
├── docs/                     # Deployment, staging, and GitHub Actions CD guides
├── .github/                  # CI/CD workflows (ci.yml, deploy.yml), PR & issue templates
└── docker-compose.yml
```

---

## 3. Architecture & Component Responsibilities

- **Backend layered flow:** `api/routes/` (HTTP, validation, auth, rate limits) → `services/` (business logic, LLM/LangGraph orchestration) → `repositories/` (SQLAlchemy queries) → `models/` (ORM tables).
- **Frontend flow:** `pages/` & `components/` → `contexts/` (global state) & `hooks/` → `services/*Service.js` → `services/api.js` (Axios with interceptors, token refresh queue, and `detectLoaderMode`).
- **Mandatory:** Keep HTTP concerns (status codes, `Request`, `Depends`) out of repositories and LangGraph nodes. Keep raw SQLAlchemy queries out of routes; use repositories or services.

---

## 4. Backend Development Conventions

- **Mandatory:** Register new routers in `backend/app/main.py` with explicit `prefix` and `tags`.
- **Mandatory:** Define request/response contracts with Pydantic v2 schemas in `backend/app/schemas/` and attach `response_model=...` on routes.
- **Mandatory:** Raise domain exceptions from `app/core/exceptions.py` (`ResourceNotFoundError`, `PermissionDeniedError`, `ValidationError`, `AuthenticationError`, `ExternalServiceError`) rather than leaking raw internal errors; `main.py` maps them to HTTP 404/403/400/401/503.
- **Mandatory:** Protect user-scoped endpoints with `Depends(get_current_user)` and DB access with `Depends(get_db)` from `app/core/dependencies.py` and `app/core/database.py`.
- **Mandatory:** For quota-gated AI/feature endpoints, check quotas with `require_limit(limit_key, amount)` and increment usage only after the operation succeeds.
- **Mandatory:** Keep LLM prompt strings in `backend/app/prompts/`, not hardcoded inside routes.
- **Recommended:** Apply `@limiter.limit(...)` from `app/core/limiter.py` on public or abuse-sensitive endpoints.

---

## 5. LangGraph Development Guidelines

Active workflows live in `backend/app/graph/` (`exam_evaluation_graph.py`, `exercise_generation_graph.py`) and are documented in `LANGGRAPH_FLOW.md`.

- **Mandatory:** Define an explicit `TypedDict` state class per workflow (e.g., `ExamEvaluationState`, `ExerciseGenerationState`).
- **Mandatory:** Build graphs via a factory function (e.g., `build_*_graph(ai_service)`) using `StateGraph`, `START`, `END`, and bounded retry loops (`attempt` / `max_attempts`) for LLM JSON parsing or validation failures.
- **Mandatory:** Validate structured LLM outputs deterministically inside graph nodes or validator helpers before returning to services.
- **Recommended:** Keep nodes focused and async (`async def *_node(state) -> Dict[str, Any]`) returning partial state updates, and update the corresponding `*_FLOW.md` when changing graph topology.

---

## 6. Database & Migration Guidelines

- **Mandatory:** Use **Alembic** (`backend/alembic/`) for all schema changes. Never rely on `main.py` `lifespan` fallback `ALTER TABLE` / `create(checkfirst=True)` statements for new tables or columns.
- **Mandatory:** Whenever adding a new SQLAlchemy model file under `backend/app/models/`, import it in `backend/alembic/env.py` so `Base.metadata` includes it for `--autogenerate`.
- **Mandatory:** Review generated Alembic migrations for both `upgrade()` and `downgrade()` before committing. Never drop tables/columns or alter types destructively without explicit approval and a data-migration plan.
- **Note:** `app/core/database.py` and `alembic/env.py` normalize `postgresql://` to `postgresql+psycopg2://`.

---

## 7. Frontend Development Conventions

- **Mandatory:** Use the shared Axios instance in `frontend/src/services/api.js` for all API calls (it handles `withCredentials: true`, auth refresh queueing, and `ColdStartLoader` mode detection via `detectLoaderMode`).
- **Mandatory:** Place new API calls in domain-specific `frontend/src/services/*Service.js` files rather than calling `axios` directly from components.
- **Mandatory:** Wrap authenticated routes with `<ProtectedRoute>` and `<Layout>` in `frontend/src/App.jsx`.
- **Mandatory:** Ensure `npm run lint` (ESLint flat config in `frontend/eslint.config.js` with `react-hooks` and `react-refresh`) passes with zero errors.
- **Recommended:** Keep pages in `frontend/src/pages/<domain>/` and reusable UI in `frontend/src/components/<domain>/`.

---

## 8. Authentication & Security Requirements

- **Mandatory:** Authenticate via `get_current_user`, which supports `Authorization: Bearer <token>` and `access_token` cookies, checks the Redis blacklist (`AuthRepository.get_access_token`), validates `type == "access"`, and checks `user.is_active`.
- **Mandatory:** Never commit `.env` files, API keys, JWT secrets, or test databases (`*.db`). Use `.env.example` for template keys only.
- **Mandatory:** Preserve security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Content-Security-Policy`) and explicit CORS `allowed_origins` in `backend/app/main.py`.

---

## 9. Testing Requirements

- **Backend:** Run `pytest` from `backend/`. Configuration is in `backend/pytest.ini` (`pythonpath = .`, `asyncio_mode = auto`, `testpaths = tests`). Use `db_session` and `client` fixtures from `backend/tests/conftest.py` (in-memory SQLite; mock external LLM/Stripe/S3/Redis calls).
- **Frontend:** Run `npm test -- --run` from `frontend/` (Vitest + `jsdom` + Testing Library, configured in `frontend/vite.config.js` with `setupFiles: './src/setupTests.js'`).
- **Mandatory:** Add or update unit/integration tests when changing routes, services, LangGraph workflows, or UI components/pages.

---

## 10. Development & CI Commands

### Docker Compose (Full Stack)
```bash
docker compose up --build
```

### Backend (from `backend/`)
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
alembic upgrade head
alembic revision --autogenerate -m "describe_change"
pytest
```

### Frontend (from `frontend/`)
```bash
npm run dev
npm run lint
npm test -- --run
npm run build
```

All CI checks in `.github/workflows/ci.yml` (`pytest`, `npm run lint`, `npm test -- --run`, `npm run build`) must pass before merging to `main` or `develop`. Merges/pushes to `main` trigger `.github/workflows/deploy.yml` (documented in [docs/GITHUB_ACTIONS_CD_GUIDE.md](docs/GITHUB_ACTIONS_CD_GUIDE.md)).

---

## 11. Git Workflow & Commit Conventions

- **Mandatory:** Follow **Conventional Commits** for commit messages and PR titles, matching repository history and `.github/PULL_REQUEST_TEMPLATE.md`:
  - `feat(<scope>): ...`
  - `fix(<scope>): ...`
  - `refactor(<scope>): ...`
  - `chore(<scope>): ...`
  - `docs(<scope>): ...`
  - `ci(<scope>): ...`
- Common scopes: `backend`, `frontend`, `chore`, `frontend,backend`.
- **Mandatory:** Do not commit `.env`, `*.mp3`, `*.db`, or `frontend/dist/`.

---

## 12. Documentation Synchronization

- **Mandatory:** After every feature implementation or bug fix, check whether project documentation is affected and update it before finishing:
  - [README.md](README.md): Update when adding/removing features, tech stack dependencies, environment variables, setup steps, or project structure.
  - `backend/app/graph/*_FLOW.md` (`LANGGRAPH_FLOW.md`, `EXAM_EVALUATION_FLOW.md`, `EXERCISE_GENERATION_FLOW.md`): Update when modifying LangGraph nodes, states, or transitions.
  - `.env.example` and `backend/.env.example`: Update whenever new environment variables are introduced or removed.
  - `CLAUDE.md` / `GEMINI.md`: Update if new modules, conventions, commands, or architectural patterns are introduced.
- **Scope:** Only update documentation sections relevant to the actual change; keep entries accurate to what exists in the repository.
