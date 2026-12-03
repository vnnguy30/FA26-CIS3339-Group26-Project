# CIS 3339 Data Platform – Group 26

A MEVN application (MongoDB, Express, Vue 3, Node.js) that helps nonprofit organizations and their Community Health Workers manage clients, events, services and event registrations.

This repository builds on the CIS 4339 Data Platform template (Spring 2023 and Fall 2022 student teams).

- `backend/` – Node.js + Express REST API
- `frontend/` – Vue 3 single-page app (Vite, Pinia, Vue Router, Tailwind CSS)
- `ai_use/` – AI usage notes for each sprint

## Prerequisites

- **Node.js 18 or newer** (verified on Node 22) and npm
- **Git**
- **MongoDB:** the committed `backend/.env` already points to our MongoDB Atlas cluster, so no local database is needed

## Quick start (run the whole project locally)

Open two terminals.

**Terminal 1 – backend**

    cd backend
    npm install
    npm run db:init
    npm start

Wait for `Server listening on port 3000` and `Database connection Success!`.

**Terminal 2 – frontend**

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173 and log in with one of the demo users below.

## Demo users

| Username | Password | Role | Can do |
| --- | --- | --- | --- |
| `admin` | `admin` | editor | view, create, update and delete clients, events and services; register clients for events |
| `user` | `user` | viewer | view and search only; editor pages and editor API calls are blocked (403) |

Both accounts are created by `npm run db:init`. Passwords are stored as bcrypt hashes.

## Environment files

Both `.env` files are committed on purpose for grading. They only contain values made for this course project.

### `backend/.env`

| Variable | What it does |
| --- | --- |
| `PORT` | Port the API listens on (`3000`) |
| `MONGO_URL` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret used to sign and verify login tokens |
| `ORG_ID` | The organization this deployment serves (24-character ObjectId) |
| `CORS_ORIGIN` | The only website allowed to call the API (`http://localhost:5173` locally) |
| `SEED_ORG_NAME` | Organization name created by `db:init` |
| `SEED_VIEWER_USERNAME` / `SEED_VIEWER_PASSWORD` | Viewer account created by `db:init` (`user` / `user`) |
| `SEED_EDITOR_USERNAME` / `SEED_EDITOR_PASSWORD` | Editor account created by `db:init` (`admin` / `admin`) |

### `frontend/.env`

| Variable | What it does |
| --- | --- |
| `VITE_ROOT_API` | Base URL of the backend API, no trailing slash (`http://localhost:3000`). It is built into the bundle, so rebuild after changing it. |

`frontend/.env.example` is a reference copy.

## Database initialization

Run from the `backend` folder:

| Command | What it does |
| --- | --- |
| `npm run db:init` | Creates the organization, the two demo users, and sample clients, services, events and registrations. Safe to run more than once: existing records are kept, nothing is duplicated. |
| `npm run db:reset` | Deletes **only this organization's** data (`ORG_ID`), then seeds it again. |

## Build

    cd frontend
    npm run build      # production build into frontend/dist
    npm run preview    # serve the production build at http://localhost:5173

The backend has no build step (`npm start` runs `node app.js`; `npm run dev` runs it with nodemon).

## How we deploy

1. **Database:** MongoDB Atlas. Network Access allows connections from anywhere (`0.0.0.0/0`) so graders can connect. Run `npm run db:init` once against Atlas.
2. **Backend:** run `npm install` and `npm start` in `backend` on a Node host with the variables from `backend/.env`. Set `CORS_ORIGIN` to the exact frontend origin (scheme + host + port, no trailing slash).
3. **Frontend:** set `VITE_ROOT_API` to the backend's public URL, run `npm run build`, and publish `frontend/dist` to a static host.
4. **SPA fallback:** the static host must send unknown paths to `index.html`, so refreshing a page like `/clientdetails/<id>` works. Host-specific settings (Netlify, Vercel, Render, nginx, Apache) are in `frontend/README.md`.
5. **Check:** open `<backend URL>/health` – it should return `{ "status": "ok", "db": "connected" }` – then log in on the site as `admin` and as `user`.

For grading, the project runs locally with the Quick start above (frontend on 5173, backend on 3000), which matches the committed `CORS_ORIGIN` and `VITE_ROOT_API`.

## Known limitations

- No automated tests; the API and UI were tested manually (PowerShell / Postman and the browser).
- `VITE_ROOT_API` is fixed at build time; changing the backend URL means rebuilding the frontend.
- One organization per backend deployment (`ORG_ID`); a second organization needs its own deployment and seed.
- Material Icons load from Google Fonts, so icons need internet access.
- `npm run dev` and `npm run preview` both use port 5173 and can't run at the same time.

## Error handling and health check (B2)

### Health check

`GET /health` works without logging in. Use it to confirm the server is running after deployment.

| Database | Status | Body |
| --- | --- | --- |
| Connected | 200 | `{ "status": "ok", "db": "connected" }` |
| Not connected | 503 | `{ "status": "error", "db": "disconnected" }` |

### Error format

Every error from the API uses the same JSON shape:

    { "error": "Human readable message" }

One error handler at the end of `app.js` builds this response, so routes never send errors themselves.

| Case | Status | Example message |
| --- | --- | --- |
| Missing or invalid fields (Mongoose validation) | 400 | `Path 'firstName' is required.` |
| Invalid id, e.g. `/clients/id/abc` | 400 | `Invalid id` |
| Broken JSON in the request body | 400 | `Invalid JSON` |
| Wrong username or password | 401 | `Invalid username or password` |
| Record or route not found | 404 | `Not found` / `Route not found` |
| Duplicate value, or a delete blocked by related data | 409 | `Duplicate value: this record already exists` |
| Unexpected server error | 500 | `Something went wrong on the server` |

For 500 errors, the real error is only printed in the server console. Stack traces and MongoDB error details are never sent to the user.

### Returning an error from a route

Use the helper in `utils/httpError.js` and pass it to `next()`:

    const httpError = require('../utils/httpError');
    return next(httpError(404, 'Not found'));

### Search input

Search text is passed through `utils/escapeRegex.js` before it is used in a regular expression. Characters like `(` or `*` are treated as normal text, so a search can't crash the server or slow it down.