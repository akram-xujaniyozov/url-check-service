# URL Check Service

Fullstack service for asynchronously checking the availability of a list of URLs.

- **Backend:** Node.js + TypeScript + Express (MVC-style layout), in-memory storage
- **Frontend:** React + TypeScript + Zustand
- **Docker:** Dockerfiles for both services + `docker-compose`

## Project structure

```
url-check-service/
├── backend/
│   ├── src/
│   │   ├── models/        # in-memory data store (Job)
│   │   ├── services/      # business logic: job orchestration, URL checking
│   │   ├── controllers/   # request handlers (map HTTP <-> service layer)
│   │   ├── routes/        # Express routers
│   │   ├── app.ts         # Express app wiring
│   │   └── server.ts      # entry point
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/           # HTTP client layer (axios)
│   │   ├── store/         # Zustand global state + polling logic
│   │   ├── components/    # JobForm, JobList, JobDetails
│   │   └── App.tsx
│   └── Dockerfile
└── docker-compose.yml
```

## How it works

### Backend — `POST /api/jobs`
Accepts `{ "urls": string[] }`, creates a job with a generated `jobId` and status
`pending`, and immediately returns `{ "jobId": "..." }`. Processing happens in the
background:

- Each job has its own worker pool of **max 5 concurrent HEAD requests**.
- Multiple jobs are processed independently and concurrently.
- Before a result is saved, there's an artificial random delay of **0–10 seconds**
  (simulating slow processing, per the task spec).
- Cancelling a job (`DELETE /api/jobs/:id`) immediately marks any URL still
  `pending` as `cancelled`; URLs already `in_progress` are allowed to finish.

### Frontend
- **Job form** — paste URLs (one per line), submit to start a job.
- **Job list** — polls `GET /api/jobs` periodically, shows status + success/error counts.
- **Job details** — once a job is selected, polls `GET /api/jobs/:id` every 1.5s
  until the job reaches a terminal status (`completed` / `cancelled` / `failed`).
  Switching the active job (or creating a new one) cleanly stops the previous
  poll and ignores any late/stale response for the old job — handled centrally
  in the Zustand store (see `src/store/useJobsStore.ts`).

## Running locally (without Docker)

Requires Node.js 18+ (native `fetch`/`AbortController` used for HEAD requests).

```bash
# Backend
cd backend
npm install
npm run dev        # runs on http://localhost:4000

# Frontend (separate terminal)
cd frontend
npm install
npm run dev         # runs on http://localhost:5173, proxies /api to :4000
```

Open http://localhost:5173.

## Running with Docker

```bash
docker compose up --build
```

- Frontend: http://localhost:3000 (nginx serves the built React app and proxies
  `/api/*` to the backend container)
- Backend: http://localhost:4000

## API reference

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/jobs` | Create a job. Body: `{ "urls": string[] }`. Returns `{ "jobId": string }`. |
| GET | `/api/jobs` | List jobs (summary: id, createdAt, status, counts). |
| GET | `/api/jobs/:id` | Full job detail, including per-URL status/HTTP code/error/timing. |
| DELETE | `/api/jobs/:id` | Cancel a job; stops not-yet-started URLs. |

## Notes

- Data is stored in memory only (per task spec) — restarting the backend clears all jobs.
- URL validation happens on job creation; invalid URLs are rejected with `400` before any job is created.
- AI assistance was used minimally, per the task's stated allowance.
