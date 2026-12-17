# GEMINI.md

Antigravity workspace rules for **MyLex**.

- Read and follow all project architecture, coding conventions, security rules, testing requirements, and git conventions defined in [CLAUDE.md](./CLAUDE.md).
- Project skills are available under `.agents/skills/` (`code-review`, `create-feature`, `database-migration`) and mirror `.claude/skills/`.
- Never modify existing application architecture, invent unverified commands/directories, or commit `.env` files or credentials.
- Before finishing code changes, validate with the relevant repository checks: `pytest` (in `backend/`), `npm run lint`, `npm test -- --run`, and `npm run build` (in `frontend/`).
- After every implementation or fix, update affected project documentation (`README.md`, `backend/app/graph/*_FLOW.md`, `.env.example` / `backend/.env.example`, and `CLAUDE.md`) so project docs stay accurate.
