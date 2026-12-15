# MyLex

An all-in-one language learning platform focused on English proficiency and **FCE (B2 First) exam preparation**. It consists of a **React web application**, a **FastAPI backend** powered by AI workflows built with **LangGraph**, and a browser extension (**MyLex Assistant**).

---

## Project Architecture

```text
MyLex/
├── backend/              # REST API built with FastAPI, SQLAlchemy, Alembic and LangGraph
│   ├── alembic/          # PostgreSQL database migrations
│   ├── app/
│   │   ├── api/routes/   # API endpoints (auth, vocabulary, AI, grammar, exams, chat, Stripe, etc.)
│   │   ├── core/         # Configuration, JWT security, Redis and rate limiting
│   │   ├── data/         # Seed data and initial content (theory, audio, roadmaps, exercises)
│   │   ├── graph/        # LangGraph workflows (exam generation and evaluation)
│   │   ├── models/       # SQLAlchemy models
│   │   ├── prompts/      # AI prompts for chat, practice and exams
│   │   ├── repositories/ # Data access layer
│   │   ├── schemas/      # Pydantic schemas
│   │   └── services/     # Business logic
│   └── tests/            # Unit and integration tests (pytest)
├── frontend/             # React SPA built with Vite and Tailwind CSS
│   └── src/
│       ├── components/   # UI components (dashboard, dictionary, exams, grammar, modals)
│       ├── contexts/     # Auth, AI, Settings and Vocabulary contexts
│       ├── hooks/        # Domain-specific custom hooks
│       ├── pages/        # Main views (auth, dashboard, exams, games, grammar, social, writing)
│       └── services/     # HTTP clients (Axios) for API communication
├── extension/            # Manifest V3 browser extension (Chrome / Firefox)
│   └── src/              # Content scripts, background worker, popup and floating components
├── storage/              # Local storage mounted in Docker
└── docker-compose.yml    # Orchestration of PostgreSQL, Redis, Backend and Frontend
```

---

## Key Features

- **Authentication & Security**: User registration, JWT-based authentication, email verification, password recovery, Google OAuth login, security headers and rate limiting (`slowapi`).
- **AI-Powered Vocabulary & Dictionary**: Create and manage vocabulary lists, access an AI-powered dictionary, retrieve related images (Google Custom Search), listen to pronunciations through TTS, and use an **adaptive spaced repetition system** (`/api/word-stats`).
- **Grammar & Learning Roadmap**: Structured grammar lessons with audio, interactive exercises (fill-in-the-blanks, multiple choice, matching, ordering and sentence transformations), Grammar Traps and a personalized progress roadmap (`/api/roadmap`).
- **FCE Exam Preparation**: Dedicated **Listening, Reading, Speaking and Writing** modules, featuring AI-assisted exam generation and evaluation through **LangGraph**.
- **AI Writing & Chat**: Writing editor, adaptive writing exercises and gamified chat rooms featuring AI personas and hybrid memory summarization.
- **Educational Mini-Games**: Hangman, Listening Game, Random Game, Synonyms & Antonyms, Visual Memory and Writing Game.
- **Social Features & Gamification**: User profiles, learning statistics, daily streaks and a friends system.
- **Subscriptions (Stripe)**: Stripe integration for **Pro** and **Premium** plans (monthly and yearly), with usage limits and subscription management.
- **Browser Extension (MyLex Assistant)**: Contextual floating menu available on any webpage to look up definitions, check grammar, search for images and save vocabulary directly to MyLex lists.

---

## Technology Stack

| Layer | Main Technologies |
| :--- | :--- |
| **Backend** | Python, FastAPI, Uvicorn, SQLAlchemy 2, Alembic, Pydantic v2, LangGraph, OpenAI, Redis, SlowAPI, Stripe, Resend, Boto3 |
| **Database** | PostgreSQL 15, Redis |
| **Frontend** | React 19, Vite 8, Tailwind CSS 4, React Router 7, Framer Motion, Recharts, Axios, `@react-oauth/google` |
| **Browser Extension** | React 18, Vite 5, `@crxjs/vite-plugin` (Manifest V3), Axios |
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
  - `BACKEND_BASE_URL`, `FRONTEND_BASE_URL`, `EXTENSION_ORIGIN`, `ADMIN_API_KEY`

- **External services (optional, depending on the features you want to use):**
  - **AI:** `OPENAI_API_KEY` (and `GROQ_API_KEY`, if applicable)
  - **Google OAuth & Images:** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_IMAGE_API_KEY`, `SEARCH_ENGINE_ID`
  - **Payments (Stripe):** `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PRO_MONTHLY`, `STRIPE_PRICE_PRO_YEARLY`, `STRIPE_PRICE_PREMIUM_MONTHLY`, `STRIPE_PRICE_PREMIUM_YEARLY`
  - **Email:** `RESEND_API_KEY` or `EMAIL_SENDER` / `EMAIL_PASSWORD`
  - **Production Storage:** `AWS_S3_BUCKET`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `ASSETS_CDN_URL`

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

#### 3. Browser Extension

```bash
cd extension
npm install
npm run build
```

Then load the `extension/dist` directory into your browser:

- **Chrome / Edge:** Navigate to `chrome://extensions` → Enable *Developer mode* → Click *Load unpacked*.
- **Firefox:** Navigate to `about:debugging#/runtime/this-firefox` → Click *Load Temporary Add-on* → Select `extension/dist/manifest.json`.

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

- [Project Structure](ESTRUCTURA.md)
- [System Design](design.md)
- [Data Plan](Plan_data.md)
- [LangGraph Workflow](backend/app/graph/LANGGRAPH_FLOW.md)
- [Exam Evaluation](backend/app/graph/EXAM_EVALUATION_FLOW.md)
- [Exercise Generation](backend/app/graph/EXERCISE_GENERATION_FLOW.md)
- [Privacy Policy](PRIVACY_POLICY.md) · [Terms of Service](TERMS_OF_SERVICE.md) · [Cookie Policy](COOKIES_POLICY.md)