---
name: database-migration
description: >-
  Safe workflow for SQLAlchemy model changes and Alembic migrations in MyLex,
  ensuring PostgreSQL compatibility, downgrade safety, and test verification.
---

# MyLex Database Migration Workflow

MyLex uses **SQLAlchemy 2** with **Alembic** (`backend/alembic/`). Do not rely on `backend/app/main.py` lifespan `ALTER TABLE` / `create(checkfirst=True)` fallbacks for new schema changes.

## Safe Migration Steps

1. **Inspect Existing Models & Relationships**
   - Review `backend/app/models/` and recent revisions in `backend/alembic/versions/` to match naming, foreign keys, indexes, and types (note: PostgreSQL 15 is used in Docker/prod, while `pytest` uses SQLite in-memory via `backend/tests/conftest.py`).

2. **Verify `alembic/env.py` Registration**
   - Ensure every new or modified model module is imported in `backend/alembic/env.py` so `Base.metadata` includes it for `--autogenerate`.

3. **Generate the Migration**
   - From `backend/`:
     ```bash
     alembic revision --autogenerate -m "short_snake_case_description"
     ```
   - Avoid hardcoding database URLs; `alembic/env.py` reads `settings.DATABASE_URL` and normalizes `postgresql://` to `postgresql+psycopg2://`.

4. **Review `upgrade()` and `downgrade()`**
   - Inspect the generated file in `backend/alembic/versions/` line by line.
   - Verify `downgrade()` cleanly reverses `upgrade()`.
   - **Mandatory:** Never include destructive changes (`drop_table`, `drop_column`, lossy `alter_column`) without explicit user approval and a data-backfill/migration plan.
   - For non-nullable new columns on existing tables, add a `server_default` or a two-step backfill before setting `nullable=False`.

5. **Verify Compatibility & Apply**
   - Apply locally from `backend/`:
     ```bash
     alembic upgrade head
     ```
   - Optionally test rollback and re-apply (`alembic downgrade -1` then `alembic upgrade head`) on a dev database when safe.

6. **Test Verification**
   - Run `pytest` from `backend/` to confirm `Base.metadata.create_all` in `tests/conftest.py` and existing tests remain green. Add model/repository tests for new columns or constraints.
