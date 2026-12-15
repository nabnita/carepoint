# CarePoint — Patient Admission Management

CarePoint is a full-stack patient admission management dashboard for hospital staff. It lets staff admit patients, search and filter records, update details, discharge patients, and remove records with a confirmation step. The frontend is built with **React + Vite + Tailwind CSS**, and the backend is a **Python FastAPI** service backed by **PostgreSQL on Neon** with **SQLAlchemy 2.0** and **Alembic** migrations.

## Live Links

| Service | URL |
| --- | --- |
| Frontend (Vercel) | **https://carepoint-hazel.vercel.app** |
| Backend API (Vercel) | **https://carepoint-api-lime.vercel.app** |
| Interactive API docs (Swagger) | https://carepoint-api-lime.vercel.app/docs |
| Backend health check | https://carepoint-api-lime.vercel.app/health |
| GitHub repository | https://github.com/nabnita/carepoint |

## Screenshots

| Dashboard (desktop) |
| --- |
| ![CarePoint dashboard on desktop](docs/screenshots/dashboard-desktop.png) |

| Add / admit patient form | Dashboard (mobile) |
| --- | --- |
| ![New patient admission modal](docs/screenshots/add-patient-modal.png) | ![CarePoint dashboard on mobile](docs/screenshots/dashboard-mobile.png) |

## Features

- **Add patient** with all required fields and validation on both client and server.
- **List patients** in a responsive view: a table on desktop and stacked cards on mobile.
- **Search by name** (case-insensitive) and **filter by Ward, Department, and Doctor**. Filters are combinable with each other and with the search text, and are applied on the backend.
- **Edit patient** details through the same validated form used for admission.
- **Discharge patient** with a confirmation dialog; discharged patients remain in the system with status `DISCHARGED`. Attempting to discharge an already-discharged patient returns `409`.
- **Delete patient** with a confirmation dialog; deletion happens only after explicit confirmation.
- **Dashboard summary cards** for total, currently admitted, and discharged counts.
- **Responsive design** tested on desktop and mobile viewports.
- **User feedback** with loading skeletons, inline validation messages, toast notifications, and retry/error states.
- No login/signup, as specified in the assignment brief.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 7, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react` icons |
| Backend | Python 3.12+ (3.13 locally), FastAPI, Uvicorn |
| ORM & migrations | SQLAlchemy 2.0, Alembic |
| Database driver | psycopg 3 (`psycopg[binary]`) |
| Database | PostgreSQL on Neon (serverless; pooled connection in production) |
| Validation | Pydantic v2 on the backend + custom client-side validation in React |
| Testing | pytest + FastAPI `TestClient` (34 backend tests) |
| Hosting | Vercel (frontend static build + backend Python Function) |
| Neon project | `young-art-33897785` (organization `org-misty-bird-91888088`) |

## Architecture

```
React (Vite + Tailwind)  ──HTTPS/JSON──▶  FastAPI (Vercel Python Function)
                                                  │
                                                  ▼
                                        SQLAlchemy 2.0 + psycopg 3
                                                  │
                                                  ▼
                                     Neon PostgreSQL (production branch)
```

- The frontend never connects to the database. It talks only to the versioned REST API under `/api/v1`.
- The API base URL is configured with `VITE_API_BASE_URL` and baked into the frontend bundle at build time.
- Alembic manages schema changes; the production database was migrated with `alembic upgrade head`.
- Dropdown options and validations share a single source of truth in `backend/app/core/constants.py`; the frontend fetches the options from `GET /api/v1/metadata`.
- Database constraints mirror business rules (age range check, status check, non-empty name), while Pydantic schemas provide clear, independent API validation messages.

## Patient Data Model

| Field | Type | Validation |
| --- | --- | --- |
| `id` | UUID | Primary key, generated server-side |
| `name` | string | Required, letters only (letters grouped by single space, period, apostrophe, or hyphen; no digits or other special characters), max 120 characters |
| `age` | integer | Required, `0`–`120` inclusive |
| `gender` | string | Required, one of `Male`, `Female`, `Other` |
| `ward` | string | Required, one of the predefined wards |
| `department` | string | Required, one of the predefined departments |
| `doctor` | string | Required, one of the predefined doctors |
| `admission_date` | date (ISO `YYYY-MM-DD`) | Required, cannot be in the future |
| `status` | string | `ADMITTED` (default) or `DISCHARGED` |
| `created_at` / `updated_at` | timestamps | Managed server-side |

Predefined options:

- **Wards:** General, ICU, Emergency, Pediatrics, Maternity, Surgical, Cardiac, Oncology
- **Departments:** General Medicine, Cardiology, Orthopedics, Neurology, Pediatrics, Oncology, Surgery, Emergency Medicine, Gynecology
- **Doctors:** Dr. A. Sharma, Dr. R. Mehta, Dr. S. Iyer, Dr. P. Nair, Dr. K. Verma, Dr. M. Kapoor, Dr. N. Reddy, Dr. T. Bose

## API Reference

Base URL: `https://carepoint-api-lime.vercel.app` (local: `http://localhost:8000`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Service health check |
| `GET` | `/api/v1/metadata` | Selectable genders, wards, departments, doctors, and statuses |
| `GET` | `/api/v1/stats` | Dashboard counts: `{ total, admitted, discharged }` |
| `GET` | `/api/v1/patients` | List patients. Query params: `search`, `ward`, `department`, `doctor`, `status`, `page`, `page_size` |
| `POST` | `/api/v1/patients` | Create a patient (`201`) |
| `GET` | `/api/v1/patients/{id}` | Fetch one patient (`404` if not found) |
| `PUT` | `/api/v1/patients/{id}` | Update a patient |
| `PATCH` | `/api/v1/patients/{id}/discharge` | Mark a patient as discharged (`409` if already discharged) |
| `DELETE` | `/api/v1/patients/{id}` | Delete a patient (`204`) |

Validation failures return `422` with field-level details. Interactive documentation is available at `/docs`.

## Project Structure

```
carepoint/
├── backend/
│   ├── app/
│   │   ├── api/v1/            # patients, metadata, stats, router
│   │   ├── core/              # settings + predefined constants
│   │   ├── database/          # engine/session, declarative base
│   │   ├── models/            # SQLAlchemy Patient model
│   │   ├── repositories/      # query/CRUD layer
│   │   ├── schemas/           # Pydantic request/response schemas
│   │   └── main.py            # FastAPI app, CORS, router mounting
│   ├── migrations/            # Alembic env + versions
│   ├── tests/                 # pytest suite
│   ├── alembic.ini
│   ├── requirements.txt
│   ├── .env.example
│   └── .vercelignore
├── frontend/
│   ├── src/
│   │   ├── components/        # Header, StatsCards, FilterBar, PatientTable, modals, Toast
│   │   ├── services/api.js    # fetch wrapper around the backend API
│   │   ├── App.jsx            # dashboard state, filters, CRUD flows
│   │   ├── index.css
│   │   └── main.jsx
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example
│   └── .vercelignore
├── docs/screenshots/
├── neon.ts                    # Neon CLI project config
└── README.md
```

## Local Setup

### Prerequisites

- Python **3.12+**
- Node.js **20+** and npm
- A PostgreSQL database (Neon recommended). Alembic migrations are PostgreSQL-ready; the app also supports SQLite URLs for quick local experiments if desired.

### 1. Backend

```bash
cd backend

python3 -m venv .venv
source .venv/bin/activate            # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Create `backend/.env` from `backend/.env.example` and set:

```env
DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST/DBNAME?sslmode=require
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

> Use a direct/unpooled Neon connection string for local Alembic runs. Convert `postgresql://` to `postgresql+psycopg://` so SQLAlchemy uses psycopg 3. Never commit `.env`.

Apply migrations and start the API:

```bash
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

- API: http://localhost:8000
- Swagger docs: http://localhost:8000/docs
- Health: http://localhost:8000/health

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Start the dev server:

```bash
npm run dev
```

Open http://localhost:5173.

Production build check:

```bash
npm run build
```

### 3. Tests

```bash
cd backend
.venv/bin/python -m pytest -q
```

The suite covers CRUD, combined filters/search, validation rules on all fields, discharge behavior (`409` on repeat), `404` handling, stats, and metadata. Tests use an isolated in-memory SQLite database via dependency override and do not touch Neon.

## Deployment

Both projects were deployed to Vercel under the repository owner's account:

- **Backend** (`backend/`): Vercel auto-detects FastAPI (`app/main.py:app`) as a Python Function.
  - Production environment variables:
    - `DATABASE_URL` — Neon **pooled** connection string converted to `postgresql+psycopg://` (secret). The SQLAlchemy engine disables psycopg server-side prepared statements (`prepare_threshold=None`) and recycles idle connections so it works cleanly through Neon's PgBouncer pooler in a serverless environment.
    - `CORS_ORIGINS` — `https://carepoint-hazel.vercel.app,http://localhost:5173,http://127.0.0.1:5173` (secret/config).
  - Migrations were applied to Neon before deploying, using the direct/unpooled URL from the project's `.env.local`.
- **Frontend** (`frontend/`): Vercel detects Vite (`vite build` → `dist`).
  - Production environment variable:
    - `VITE_API_BASE_URL=https://carepoint-api-lime.vercel.app`

Local `.env` files, `.env.local`, `.venv`, `node_modules`, SQLite files, and `.vercel` link folders are excluded from Git and from Vercel uploads via `.gitignore` / `.vercelignore`.

## Notes

- Authentication and user roles are intentionally omitted because the assignment brief specifies no login/signup.
- Admission dates are validated against the server's current date and the browser's local date; future dates are rejected on both sides.
- The frontend is a single-page dashboard with no client-side route deep links; all data operations go through the backend API.
