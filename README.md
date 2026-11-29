# WorkSphere — preserved dashboard + implementation starter for Project Assessment 01

**Dashboard preservation:** the original 445-line dashboard is retained at `frontend/src/app/page.tsx`. See `PRESERVED-DASHBOARD-NOTE.md` for the current integration status.

This repository is a runnable foundation for the WorkSphere multi-tenant project-management assessment. It includes a Next.js UI, Express API, PostgreSQL schema, JWT login, organization-scoped project/task endpoints, FastAPI analytics, a streaming CSV report processor, Docker Compose, and a manual test checklist.

## Run locally
1. Install Docker Desktop and start it.
2. Copy `.env.example` to `.env`. Change `JWT_SECRET` and `POSTGRES_PASSWORD`.
3. Run `docker compose up --build`.
4. Open the UI at http://localhost:3001, API health at http://localhost:5000/api/v1/health, analytics health at http://localhost:8000/health.
5. Create a workspace from the UI. Password must be at least 10 characters.

## API
- `POST /api/v1/auth/register` `{name,email,password,organization}`
- `POST /api/v1/auth/login` `{email,password}`
- Authenticated endpoints require `Authorization: Bearer <token>`
- `GET/POST /api/v1/projects`
- `GET/POST /api/v1/tasks`
- `PATCH/DELETE /api/v1/tasks/:id`
- `GET /api/v1/members`
- `POST /api/v1/invitations`
- `GET /api/v1/activity`
- `GET /api/v1/health` (public)

## Analytics
`POST http://localhost:8000/analytics/productivity` with header `X-API-Key: local-analytics-key` and JSON:
`{"organization_id":1,"tasks":[{"completed":true},{"completed":false,"overdue":true}]}`

## Python CSV processor
From `python_processor`: `python -m pip install -e .` (or run with `PYTHONPATH=.`) then `python run_report.py`. The processor iterates rows rather than loading the entire CSV.

## Important scope / assessment honesty
This is a working starter, not a claim that all 15 advanced assessment criteria are fully satisfied. Remaining work before submission includes refresh-token rotation/revocation, invitation acceptance/email delivery, full teams/milestones/comments/attachments APIs and UI, optimistic concurrency/version checks, realtime transport, durable queue + retry/dead-letter handling, third-party webhook integrations, comprehensive automated tests (including cross-tenant and race tests), OpenAPI/Postman collection, CI/CD deployment workflow, production secrets/HTTPS/reverse proxy/monitoring, backup-restore drill, and architecture/incident-response evidence. The original user's existing 451-line dashboard was not supplied in this generated package and is not merged here.

## Security notes
Never deploy with sample secrets. Restrict CORS, use HTTPS, rotate secrets, add rate limiting, refresh-token storage/revocation, audit all mutations, and run migrations through a controlled migration tool in production. Local Docker defaults are for development only.
