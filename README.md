## Fullstack ElevenLabs App

This repository contains a full-stack assignment implementing:

- Backend (Node.js + Express) with MySQL
- Supabase (Auth on frontend, Activity Logging on backend)
- ElevenLabs API integration (agents, conversations)
- Frontend (React + Vite)
- Ready for deployment on Vercel (frontend) and Vercel Serverless (backend)

### Monorepo Structure

- `backend/` — Express API, MySQL integration, ElevenLabs sync, Supabase logging
- `frontend/` — React app (Vite) with Supabase authentication and UI
- `database/schema.sql` — MySQL schema dump (users, agents, conversations)

---

## Environment Variables

Copy `env.example` and fill values for local development:

Backend (MySQL, Supabase service role, ElevenLabs):

```
MYSQL_HOST=
MYSQL_USER=
MYSQL_PASSWORD=
MYSQL_DATABASE=
ELEVENLABS_API_KEY=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
PORT=5000
```

Frontend (Vite):

```
VITE_API_BASE_URL=http://localhost:5000   # client will append /api
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Do not commit real secrets.

---

## Database Setup (MySQL)

Run the schema on your MySQL instance:

```
mysql -u <user> -p < db_name < database/schema.sql
```

Or via Node script (uses backend/.env DB_* vars):

```
cd backend
npm run db:migrate
```

Soft delete is supported via `deleted_at` fields. Indexes are created for search and filtering fields.

---

## Backend (Node + Express)

Install dependencies and run:

```
cd backend
npm install
npm run dev
```

API base: `http://localhost:5000`

Endpoints:

- `POST /api/users` — create user
- `GET /api/users?search=&role=&status=&page=&limit=` — list with search/filter/pagination
- `PUT /api/users/:id` — update user
- `DELETE /api/users/:id` — soft delete
- `GET /api/elevenlabs/agents` — sync agents from ElevenLabs and return stored agents
- `GET /api/elevenlabs/conversations?agent_external_id=&page=&limit=` — sync conversations and return stored list
- `POST /api/logs` — append activity log to Supabase
- `GET /api/logs?page=&limit=` — read activity logs from Supabase

Supabase logs are written to `activity_logs` (Supabase Postgres). Suggested schema:

```
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  details jsonb,
  created_at timestamptz not null default now()
);
```

---

## Frontend (React + Vite)

Install and run:

```
cd frontend
npm install
npm run dev
```

Pages:

- Auth: Login, Sign Up (Supabase)
- Users: list, search/filter/pagination, add/edit, soft delete
- Agents: list agents and "Sync Agents"
- Conversations: list with pagination, filter by agent
- Activity Logs: view logs stored in Supabase

Protected routes require a Supabase session.

---

## ElevenLabs Integration

- API key is used only on the backend (`ELEVENLABS_API_KEY`)
- Agents: `GET /v1/agents`
- Conversations: `GET /v1/conversations`
- Responses are upserted into MySQL (`elevenlabs_agents`, `elevenlabs_conversations`)

---

## Deployment on Vercel

This monorepo can be deployed as two projects:

1) Backend Project
- Framework preset: Node.js
- Set project root to `backend/`
- Add environment variables (MySQL, Supabase service role, ElevenLabs)
- The serverless entry is `backend/api/index.js` (Express wrapped with `serverless-http`)

2) Frontend Project
- Framework preset: Vite
- Set project root to `frontend/`
- Environment variables:
  - `VITE_API_BASE_URL` pointing to your deployed backend URL
  - `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

Connect both to your GitHub repository via Vercel dashboard.

---

## Notes

- All ElevenLabs calls are strictly on the backend.
- Soft delete is implemented for application data.
- Pagination and filtering are implemented at the database level.
- Code quality is prioritized over UI design.

# fullstack-elevenlabs-app
fullstack-elevenlabs-app task
