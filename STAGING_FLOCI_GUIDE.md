# Local Staging Environment Guide (Floci + Nginx)

This guide explains how the local staging environment works in **MyLex**, what problems it solves, how to prepare and start it, and how to use and update it day-to-day.

---

## 1. What Problem It Solves

Local development (`docker-compose.yml`) runs Vite on HTTP (`:5173`), Uvicorn with `--reload`, and stores media locally under `/static/*`. Production ([AWS_DEPLOYMENT_GUIDE.md](./AWS_DEPLOYMENT_GUIDE.md)) runs very differently:

- **S3 instead of local disk:** Audio and Pixabay images are read/written via `boto3` to separate S3 buckets.
- **CloudFront HTTPS + SPA routing:** Static assets and `frontend/dist/` are served over HTTPS, with `403`/`404` falling back to `/index.html` and prefix behaviors routing `/exam_audio/*`, `/theory_audio/*`, and `/word_images/*` to S3.
- **Cross-origin HTTPS cookies:** Auth relies on `HttpOnly; Secure; SameSite=None` cookies across two distinct HTTPS origins (frontend and backend).
- **Production container & memory constraints:** `backend/Dockerfile` runs `entrypoint.sh` (`alembic upgrade head` + `uvicorn` with 2 workers, no `--reload`) on an EC2 `t3.micro`.

**Floci** (`floci/floci:latest`) + **Nginx** (`nginx:alpine`) emulate this full AWS architecture locally, **100% free and with zero risk to production**, so you can catch S3, CORS, cookie, migration, or Vite build issues before deploying.

---

## 2. Architecture & Structure

```mermaid
flowchart LR
    Browser["Browser (HTTPS)"] -->|":8443"| Proxy["cdn-proxy (Nginx + mkcert TLS)"]
    Browser -->|":8444"| Proxy
    Proxy -->|"Default (*) + fallback -> /index.html"| Dist["frontend/dist (Static SPA)"]
    Proxy -->|"/exam_audio/*, /theory_audio/*"| FlociAudio["Floci S3 (:4566) mylex-audio-staging"]
    Proxy -->|"/word_images/*"| FlociImg["Floci S3 (:4566) mylex-images-staging"]
    Proxy -->|"HTTPS -> HTTP :8000"| API["api (backend/Dockerfile, mem_limit: 900m)"]

    API -->|"boto3 (AWS_ENDPOINT_URL)"| FlociAudio
    API -->|"boto3 (AWS_ENDPOINT_URL)"| FlociImg
    API -->|"PostgreSQL :5432"| DB["db (postgres:15-alpine)"]
    API -->|"Redis :6379"| Redis["redis (redis:alpine)"]
```

### Key Files

| File | Purpose |
| :--- | :--- |
| [docker-compose.staging.yml](./docker-compose.staging.yml) | Compose override adding `floci`, `floci-init`, `cdn-proxy`, and configuring `api` for `ENVIRONMENT=staging`. |
| [nginx/staging.conf](./nginx/staging.conf) | Nginx reverse proxy emulating CloudFront (`:8443` frontend + S3 asset paths, `:8444` backend HTTPS). |
| [nginx/floci-cors.json](./nginx/floci-cors.json) | S3 CORS policy applied to both staging buckets (`AllowedOrigins: ["https://localhost:8443"]`). |
| `nginx/certs/` | Local TLS certificates (`localhost.pem`, `localhost-key.pem`), gitignored. |

### Containers & Ports

| Service | Container | Port(s) | Role |
| :--- | :--- | :--- | :--- |
| `cdn-proxy` | `mylex_cdn_proxy_staging` | `8443`, `8444` | Serves `frontend/dist/`, proxies asset paths to Floci, and terminates HTTPS for `api`. |
| `api` | `mylex_api_staging` | `8000` | Production-like FastAPI container (`alembic upgrade head`, 2 workers, `mem_limit: 900m`). |
| `floci` | `mylex_floci_staging` | `4566` | Local AWS S3 emulator (`mylex-audio-staging`, `mylex-images-staging`). |
| `floci-init` | `mylex_floci_init` | — | One-shot init container: creates buckets, sets CORS, syncs `exam_audio` & `theory_audio`. |
| `db` | `mylex_db_` | `5432` | PostgreSQL 15 (reuses `postgres_data` volume). |
| `redis` | `mylex-redis-1` | `6379` | Redis cache & token blacklist (reuses `redis_data` volume). |

> **Note:** Floci may log `INFO ... recoverable I/O exception ... unix://localhost:2375` on startup. This is harmless—Floci's S3 service runs in-process and does not need the Docker socket.

---

## 3. Initial Preparation & First Start

1. **Ensure Docker Desktop is running.**
2. **If your dev stack is running, stop it first** (without `-v` so your database volume is preserved):
   ```powershell
   docker compose down
   ```
3. **Generate local TLS certificates** (one-time setup):
   ```powershell
   mkdir -p nginx/certs
   mkcert -cert-file nginx/certs/localhost.pem -key-file nginx/certs/localhost-key.pem localhost 127.0.0.1
   ```
4. **Build the frontend bundle** pointing to the HTTPS staging backend:
   ```powershell
   $env:VITE_API_URL="https://localhost:8444"; npm --prefix frontend run build
   ```
5. **Start the staging stack:**
   ```powershell
   docker compose -f docker-compose.yml -f docker-compose.staging.yml up --build
   ```

Wait until `mylex_floci_init` prints `Floci S3 initialization complete.` and `mylex_api_staging` is listening on port `8000`.

---

## 4. Day-to-Day Usage

### Endpoints
- **Frontend (SPA + S3 Assets):** `https://localhost:8443`
- **Backend API (HTTPS):** `https://localhost:8444` (Swagger: `https://localhost:8444/docs`, Health: `https://localhost:8444/health`)
- **Floci S3 Endpoint:** `http://localhost:4566`
- **Floci Web Console (UI):** `http://localhost:4566/_floci/ui`

### Common Commands
- **Start staging (without rebuilding):**
  ```powershell
  docker compose -f docker-compose.yml -f docker-compose.staging.yml up -d
  ```
- **Check logs:**
  ```powershell
  docker compose -f docker-compose.yml -f docker-compose.staging.yml logs -f api cdn-proxy floci
  ```
- **Stop staging (keeps DB and Floci data):**
  ```powershell
  docker compose -f docker-compose.yml -f docker-compose.staging.yml down
  ```
- **Switch back to local development:**
  ```powershell
  docker compose -f docker-compose.yml -f docker-compose.staging.yml down
  docker compose up
  ```
- **Run backend unit/integration tests inside the staging image:**
  ```powershell
  docker compose -f docker-compose.yml -f docker-compose.staging.yml run --rm --no-deps --entrypoint pytest -e ENVIRONMENT=local -e DATABASE_URL=sqlite:///:memory: api
  ```

---

## 5. How to Update Staging

- **After frontend changes:** Rebuild `frontend/dist/` (Nginx mounts it directly, no container restart needed):
  ```powershell
  $env:VITE_API_URL="https://localhost:8444"; npm --prefix frontend run build
  ```
- **After backend code, dependency, or Alembic migration changes:** Rebuild and restart `api`:
  ```powershell
  docker compose -f docker-compose.yml -f docker-compose.staging.yml up -d --build api
  ```
- **After adding new local audio files (`exam_audio` / `theory_audio`):** Re-run `floci-init` to sync them into Floci S3:
  ```powershell
  docker compose -f docker-compose.yml -f docker-compose.staging.yml up floci-init
  ```
- **After changing `nginx/staging.conf`:** Restart `cdn-proxy`:
  ```powershell
  docker compose -f docker-compose.yml -f docker-compose.staging.yml restart cdn-proxy
  ```
- **To update Floci itself to a newer image:**
  ```powershell
  docker compose -f docker-compose.yml -f docker-compose.staging.yml pull floci
  docker compose -f docker-compose.yml -f docker-compose.staging.yml up -d floci
  ```
- **To reset S3 buckets from scratch** (deletes `floci_data` only, leaving `postgres_data` untouched):
  ```powershell
  docker compose -f docker-compose.yml -f docker-compose.staging.yml down
  docker volume rm mylex_floci_data
  docker compose -f docker-compose.yml -f docker-compose.staging.yml up -d
  ```
