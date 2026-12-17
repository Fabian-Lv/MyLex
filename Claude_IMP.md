# Task: Configure Claude Code for This Project

Act as a Senior Software Architect and Claude Code specialist.

Your task is to analyze the existing repository and create a complete, project-specific Claude Code configuration. The goal is to establish a professional AI-assisted development workflow adapted to the actual architecture, technologies, conventions and requirements of this project.

**IMPORTANT:** Do not assume the architecture or invent technologies, commands, directories, dependencies or conventions. Inspect the repository before making decisions.

## Phase 1 — Repository Analysis

Before creating or modifying anything:

1. Inspect the entire repository structure.
2. Identify the frontend, backend, database and infrastructure components.
3. Analyze the existing architecture and communication between components.
4. Identify frameworks, libraries, dependencies and development tools.
5. Inspect existing tests, configuration files, environment variables and scripts.
6. Review existing Git conventions and documentation.
7. Identify architectural patterns, coding conventions and potential constraints.

Pay special attention to:
- React and frontend component organization.
- FastAPI routes, services, schemas and database models.
- LangGraph workflows, nodes, states and tools.
- Authentication and authorization.
- Database migrations and persistence.
- Testing strategy.
- Docker and deployment configuration.

Do not modify application code during this phase.

## Phase 2 — Create CLAUDE.md (A)

Create a root-level `CLAUDE.md` containing project-specific instructions.

It must include:

- Project overview and objectives.
- Actual technology stack.
- Repository structure.
- Architecture and component responsibilities.
- Frontend development conventions.
- Backend development conventions.
- LangGraph development guidelines.
- Database and migration guidelines.
- API design conventions.
- Authentication and security requirements.
- Testing requirements.
- Development commands.
- Git workflow and commit conventions.

Requirements:
- Instructions must be concise, actionable and unambiguous.
- Do not duplicate the README unnecessarily.
- Do not include outdated or unverified commands.
- Clearly distinguish mandatory rules from recommendations.
- Include instructions to preserve existing architecture unless a change is justified.

## Phase 3 — Create Reusable Skills (B)

Create three project-specific Claude Code Skills under `.claude/skills/`.

### 1. code-review

Location: `.claude/skills/code-review/SKILL.md`

The skill must review:
- Code quality and maintainability.
- Architectural consistency.
- Security vulnerabilities.
- Error handling.
- Performance issues.
- Potential regressions.
- Missing or insufficient tests.

It should prioritize critical problems and provide actionable findings with file references.

### 2. create-feature

Location: `.claude/skills/create-feature/SKILL.md`

The skill must define a standardized workflow for implementing new features:

1. Understand the requirement.
2. Inspect related code.
3. Identify affected components.
4. Propose an implementation plan.
5. Identify potential architectural implications.
6. Implement the feature.
7. Add or update tests.
8. Execute relevant validation commands.
9. Summarize the changes.

It must follow the project's existing architecture and avoid unnecessary refactoring.

### 3. database-migration

Location: `.claude/skills/database-migration/SKILL.md`

The skill must define a safe workflow for database changes:

- Inspect existing models and relationships.
- Review current migration conventions.
- Generate migrations using the project's existing migration tool.
- Check upgrade and downgrade operations.
- Avoid destructive changes without explicit approval.
- Verify compatibility with existing data.
- Include appropriate tests when necessary.

Do not assume Alembic or another migration tool without verifying its use.

## Phase 4 — Create Specialized Subagents (C)

Create two specialized agents under `.claude/agents/`.

### 1. code-reviewer.md

A specialized software engineering reviewer.

Responsibilities:
- Analyze code changes independently.
- Detect architectural inconsistencies.
- Identify security and maintainability issues.
- Detect duplicated logic and unnecessary complexity.
- Review test coverage.
- Provide findings ordered by severity.

The agent must not modify application code unless explicitly requested.

### 2. test-engineer.md

A specialized testing engineer.

Responsibilities:
- Analyze the existing testing architecture.
- Identify missing test coverage.
- Design meaningful unit and integration tests.
- Test API endpoints and business logic.
- Validate LangGraph workflows where applicable.
- Identify edge cases and failure scenarios.

The agent must use the testing tools and conventions already established in the repository.

## Phase 5 — Quality and Consistency Validation

After creating the files:

1. Verify that every instruction reflects the actual project.
2. Check that the Skills do not contradict `CLAUDE.md`.
3. Ensure that agents have clear, non-overlapping responsibilities.
4. Remove redundant or generic instructions.
5. Verify the directory and file naming conventions required by Claude Code.
6. Check that all referenced commands and paths actually exist.
7. Ensure no secrets, credentials or sensitive environment variables are included.

## Final Deliverables

The final repository should contain:

```text
CLAUDE.md

.claude/
├── skills/
│   ├── code-review/
│   │   └── SKILL.md
│   ├── create-feature/
│   │   └── SKILL.md
│   └── database-migration/
│       └── SKILL.md
│
└── agents/
    ├── code-reviewer.md
    └── test-engineer.md
```

## Constraints

- Do not modify existing application code.
- Do not install additional dependencies.
- Do not change the existing architecture.
- Do not create unnecessary configuration files.
- Do not invent project conventions.
- Do not overwrite existing user configurations without reviewing them first.
- If an equivalent configuration already exists, improve or reuse it instead of duplicating it.

## Final Report

When finished, provide:

1. A summary of the repository architecture you discovered.
2. Every file created or modified.
3. An explanation of the purpose of each configuration.
4. Any assumptions or unresolved questions.
5. Any recommendations for future improvements.

The result must be a functional Claude Code configuration, not merely documentation that looks professional.
This feature should be usued also for antigravity