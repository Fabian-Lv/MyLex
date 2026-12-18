# MyLex

An all-in-one language learning platform focused on English proficiency and **FCE (B2 First) exam preparation**. It consists of a **React web application** and a **FastAPI backend** powered by AI workflows built with **LangGraph**.

---

## Project Architecture

```text
MyLex/
├── backend/              # REST API built with FastAPI, SQLAlchemy, Alembic and LangGraph
│   ├── alembic/          # PostgreSQL database migrations
│   ├── app/
│   │   ├── api/routes/   # API endpoints (auth, vocabulary, AI, grammar, exams, writing, Stripe, etc.)
│   │   ├── core/         # Configuration, JWT security, Redis and rate limiting
│   │   ├── data/         # Seed data and initial content (theory, audio by language, roadmaps, exercises)
│   │   ├── graph/        # LangGraph workflows (exam evaluation and exercise generation)
│   │   ├── models/       # SQLAlchemy models
│   │   ├── prompts/      # AI prompts for AI features, practice and exams
│   │   ├── repositories/ # Data access layer
│   │   ├── schemas/      # Pydantic schemas
│   │   └── services/     # Business logic
│   ├── tests/            # Unit and integration tests (pytest)
│   ├── Dockerfile        # Non-root production image with entrypoint.sh
│   └── entrypoint.sh     # Runs Alembic migrations before starting Uvicorn
├── frontend/             # React SPA built with Vite and Tailwind CSS
│   └── src/
│       ├── components/   # UI components (dashboard, dictionary, exam, grammar, modals)
│       ├── contexts/     # Auth, AI, Settings and Vocabulary contexts
│       ├── hooks/        # Domain-specific custom hooks
│       ├── pages/        # Main views (auth, dashboard, exam, games, grammar, social, vocabulary, writing)
│       └── services/     # HTTP clients (Axios) for API communication
├── .github/workflows/    # CI (ci.yml) and frontend S3/CloudFront deploy (deploy.yml)
├── storage/              # Local storage mounted in Docker
└── docker-compose.yml    # Orchestration of PostgreSQL, Redis, Backend and Frontend
```

---

## Key Features

- **Authentication & Security**: User registration, JWT-based authentication, email verification, password recovery, Google OAuth login, security headers and rate limiting (`slowapi`).
- **AI-Powered Vocabulary & Dictionary**: Create and manage vocabulary lists, access an AI-powered dictionary, retrieve related images (Google Custom Search), listen to pronunciations through TTS, and use an **adaptive spaced repetition system** (`/api/word-stats`).
- **Grammar & Learning Roadmap**: Structured grammar lessons with audio, interactive exercises (fill-in-the-blanks, multiple choice, matching, ordering and sentence transformations), Grammar Traps and a personalized progress roadmap (`/api/roadmap`).
- **FCE Exam Preparation**: Dedicated **Listening, Reading, Speaking and Writing** modules, featuring AI-assisted exam generation and evaluation through **LangGraph**.
- **AI Writing & Pronunciation**: Writing editor, adaptive writing exercises, and AI-assisted pronunciation and speech synthesis.
- **Educational Mini-Games**: Hangman, Listening Game, Random Game, Synonyms & Antonyms, Visual Memory and Writing Game.
- **Social Features & Gamification**: User profiles, learning statistics, daily streaks and a friends system.
- **Subscriptions (Stripe)**: Stripe integration for **Pro** and **Premium** plans (monthly and yearly), with usage limits and subscription management.

---

## Technology Stack

| Layer | Main Technologies |
| :--- | :--- |
| **Backend** | Python, FastAPI, Uvicorn, SQLAlchemy 2, Alembic, Pydantic v2, LangGraph, OpenAI, Redis, SlowAPI, Stripe, Resend, Boto3 |
| **Database** | PostgreSQL 15, Redis |
| **Frontend** | React 19, Vite 8, Tailwind CSS 4, React Router 7, Framer Motion, Recharts, Axios, `@react-oauth/google` |
| **Testing** | `pytest` / `pytest-asyncio` (Backend), `vitest` / Testing Library (Frontend) |

---

## Prerequisites

- **Docker** and **Docker Compose** (recommended for running the entire environment).
- Alternatively, for manual local development:
  - **Python 3.11+**
  - **Node.js 18+** and **npm**
  - **PostgreSQL 15+** and **Redis**

---

## Environment Variables

Before starting the project, configure the `.env` files using the provided `.env.example` templates (in the root directory, `backend/`, and `frontend/`).

- **Database and ports (root `.env`):**
  - `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT`
  - `BACKEND_PORT`, `FRONTEND_PORT`, `REDIS_PORT`, `REDIS_URL`

- **Security and API configuration (`backend/.env`):**
  - `DATABASE_URL`, `REDIS_URL`, `SECRET_KEY`, `ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES`, `ENVIRONMENT`
  - `BACKEND_BASE_URL`, `FRONTEND_BASE_URL`, `CORS_ORIGIN` (comma-separated allowed origins), `ADMIN_API_KEY`

- **Frontend configuration (`frontend/.env`):**
  - `VITE_API_URL` (required backend API base URL), `VITE_GOOGLE_CLIENT_ID`, `VITE_ASSETS_CDN_URL`

- **External services (optional, depending on the features you want to use):**
  - **AI:** `OPENAI_API_KEY` (and `GROQ_API_KEY`, if applicable)
  - **Google OAuth & Images:** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_IMAGE_API_KEY`, `SEARCH_ENGINE_ID`
  - **Payments (Stripe):** `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PRO_MONTHLY`, `STRIPE_PRICE_PRO_YEARLY`, `STRIPE_PRICE_PREMIUM_MONTHLY`, `STRIPE_PRICE_PREMIUM_YEARLY`
  - **Email:** `RESEND_API_KEY` or `EMAIL_SENDER` / `EMAIL_PASSWORD`
  - **Production Storage:** `AWS_S3_BUCKET`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `ASSETS_CDN_URL` (audio assets are organized by language under `exam_audio/<lang>/` and `theory_audio/<lang>/`)

---

## Installation & Setup

### Option 1: Docker Compose (Recommended)

```bash
docker compose up --build
```

The following services will be available by default, depending on your `.env` configuration:

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:8000` (Swagger documentation available at `/docs`)
- **PostgreSQL** and **Redis:** Available on the ports configured in `.env`.

---

### Option 2: Manual Local Setup

#### 1. Backend

```bash
cd backend
python -m venv venv

# Windows (PowerShell):
.\venv\Scripts\Activate.ps1

# Linux/macOS:
# source venv/bin/activate

pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

#### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## Running Tests

- **Backend (`pytest`):**

  ```bash
  cd backend
  pytest
  ```

- **Frontend (`vitest`):**

  ```bash
  cd frontend
  npm test
  ```

---

## Deployment

- **Backend (Docker):** `backend/Dockerfile` builds a non-root Python 3.11 image that runs `alembic upgrade head` via `backend/entrypoint.sh` before starting Uvicorn (`--workers 2`) on port `8000`. A rate-limit-exempt health check is exposed at `GET /health`.
- **Frontend (AWS S3 + CloudFront):** Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds the Vite bundle (`VITE_API_URL`, `VITE_GOOGLE_CLIENT_ID`, `VITE_ASSETS_CDN_URL`), syncs `dist/` to `S3_FRONTEND_BUCKET` using AWS OIDC (`AWS_DEPLOY_ROLE_ARN`, `AWS_REGION`), and invalidates `/index.html` in `CLOUDFRONT_DISTRIBUTION_ID`.

---

## Additional Documentation

- [LangGraph Workflow](backend/app/graph/LANGGRAPH_FLOW.md)
- [Exam Evaluation](backend/app/graph/EXAM_EVALUATION_FLOW.md)
- [Exercise Generation](backend/app/graph/EXERCISE_GENERATION_FLOW.md)