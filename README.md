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
│   │   ├── data/         # Seed data and initial content (theory, audio, roadmaps, exercises)
│   │   ├── graph/        # LangGraph workflows (exam evaluation and exercise generation)
│   │   ├── models/       # SQLAlchemy models
│   │   ├── prompts/      # AI prompts for AI features, practice and exams
│   │   ├── repositories/ # Data access layer
│   │   ├── schemas/      # Pydantic schemas
│   │   └── services/     # Business logic
│   └── tests/            # Unit and integration tests (pytest)
├── frontend/             # React SPA built with Vite and Tailwind CSS
│   └── src/
│       ├── components/   # Domain UI components (common, dashboard, dictionary, exam, functions, games, grammar, modals, settings, submenu, vocabulary)
│       ├── contexts/     # Auth, AI, Settings and Vocabulary contexts
│       ├── hooks/        # Domain-specific custom hooks (auth, common, dashboard, exam, games, grammar, settings, social, vocabulary, writing)
│       ├── pages/        # Main views (auth, dashboard, exam, games, grammar, public, settings, social, vocabulary, writing)
│       └── services/     # HTTP clients (Axios) for API communication
├── storage/              # Local storage mounted in Docker
├── docs/                 # Deployment, staging, and CI/CD guides
├── .github/workflows/    # CI (ci.yml) and AWS CD (deploy.yml) workflows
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

Before starting the project, configure the `.env` files using the provided `.env.example` templates (one in the root directory and another in `backend/`).

- **Database and ports (root `.env`):**
  - `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT`
  - `BACKEND_PORT`, `FRONTEND_PORT`, `REDIS_PORT`, `REDIS_URL`

- **Security and API configuration (`backend/.env`):**
  - `DATABASE_URL`, `REDIS_URL`, `SECRET_KEY`, `ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES`, `ENVIRONMENT`
  - `BACKEND_BASE_URL`, `FRONTEND_BASE_URL`, `ADMIN_API_KEY`, `EMAIL_LOGIN_ALLOWLIST`

- **External services (optional, depending on the features you want to use):**
  - **AI:** `OPENAI_API_KEY` (and `GROQ_API_KEY`, if applicable)
  - **Google OAuth:** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
  - **Images (Pixabay):** `PIXABAY_API_KEY`
  - **Payments (Stripe):** `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PRO_MONTHLY`, `STRIPE_PRICE_PRO_YEARLY`, `STRIPE_PRICE_PREMIUM_MONTHLY`, `STRIPE_PRICE_PREMIUM_YEARLY`
  - **Email:** `RESEND_API_KEY` or `EMAIL_SENDER` / `EMAIL_PASSWORD`
  - **Production / Staging Storage:** `AWS_S3_BUCKET`, `IMAGES_S3_BUCKET`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL`, `ASSETS_CDN_URL`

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

### Option 1b: Local Staging with Floci (S3 + CloudFront/TLS Emulation)

To emulate the production AWS architecture locally (Floci S3 + Nginx HTTPS reverse proxy + production `backend/Dockerfile` without `--reload`):

1. Generate local TLS certificates in `nginx/certs/` (using `mkcert`):
   ```bash
   mkdir -p nginx/certs
   mkcert -cert-file nginx/certs/localhost.pem -key-file nginx/certs/localhost-key.pem localhost 127.0.0.1
   ```
2. Build the frontend static bundle pointing to the HTTPS staging backend:
   ```bash
   cd frontend
   VITE_API_URL=https://localhost:8444 npm run build
   cd ..
   ```
   *(In PowerShell: `$env:VITE_API_URL="https://localhost:8444"; npm run build`)*
3. Start the staging stack:
   ```bash
   docker compose -f docker-compose.yml -f docker-compose.staging.yml up --build
   ```

Staging endpoints:
- **Frontend & S3 Assets (HTTPS):** `https://localhost:8443`
- **Backend API (HTTPS):** `https://localhost:8444`
- **Floci S3 Endpoint:** `http://localhost:4566`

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

## Additional Documentation

- [AWS Deployment Guide](docs/AWS_DEPLOYMENT_GUIDE.md)
- [GitHub Actions CD Guide](docs/GITHUB_ACTIONS_CD_GUIDE.md)
- [Local Staging with Floci Guide](docs/STAGING_FLOCI_GUIDE.md)
- [LangGraph Workflow](backend/app/graph/LANGGRAPH_FLOW.md)
- [Exam Evaluation](backend/app/graph/EXAM_EVALUATION_FLOW.md)
- [Exercise Generation](backend/app/graph/EXERCISE_GENERATION_FLOW.md)