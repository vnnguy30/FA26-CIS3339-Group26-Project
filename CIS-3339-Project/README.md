# Data Platform Project Setup

This project has been developed over time by students in the CIS 4339 course.

The current iteration is based on development done by:
* Jeremy Griffith and Edwin Charly in Spring of 2023
* Elliot Farmer Garcia, Agatha	Molski and Chris Blanco in Fall of 2022.

# Requirements

This project uses NodeJS, VUEJS and MongoDB.

# 2. Clone the repository

```bash
git clone https://github.com/vnnguy30/FA26-CIS3339-Group26-Project.git
cd FA26-CIS3339-Group26-Project/CIS-3339-Project
```
Run the following instructions from this application directory unless otherwise indicated. The default branch must contain the final grading configuration.

## Backend Node Application
```
cd backend
```
Follow instructions in backend README for setup and running as a local instance.

## Backend (`backend/.env`)

| Variable | Purpose |
| --- | --- |
| `MONGO_URL` | Working connection URI for the dedicated MongoDB Atlas database. |
| `PORT` | Backend HTTP port (`3000`). |
| `ORG_ID` | Organization identifier used by the application and initialization script. |
| `JWT_SECRET` | Course-only secret used to sign and verify authentication tokens. |
| `CORS_ORIGIN` | Allowed frontend origin (`http://localhost:5173` for local grading). |
| `SEED_ORG_NAME` | Name of the sample organization. |
| `SEED_VIEWER_USERNAME` | Viewer username (`user`). |
| `SEED_VIEWER_PASSWORD` | Viewer seed password (`user`). |
| `SEED_EDITOR_USERNAME` | Editor username (`admin`). |
| `SEED_EDITOR_PASSWORD` | Editor seed password (`admin`). |

## Frontend Vue 3 Application
```
cd frontend
```
Follow instructions in frontend README for setup and running as a local instance.

```env
VITE_ROOT_API=http://localhost:3000
```

`VITE_ROOT_API` specifies the backend API base URL. Vite reads this value when building the frontend; rebuild after changing it.

## 4. Backend installation and database initialization (D1)

Open a terminal in the application directory:

```bash
cd backend
npm ci
npm run db:init
npm start
```

The initialization script seeds an organization matching `ORG_ID`, viewer and editor accounts with bcrypt-hashed passwords, clients, services, events, registrations, and required indexes. The initial integration run created one organization, two users, five services, ten clients, five events, and twelve registrations. Existing data may change these counts.

The normal initialization command is nondestructive and idempotent. Run `npm run db:init` again to verify that duplicate sample records are not created. Check the printed summary for errors before continuing.

An explicit reset command is also available:

```bash
npm run db:reset
```

**Warning:** Reset is destructive. Do not run it on the shared grading database. Use only an isolated disposable test database after confirming the target configuration.

The backend listens at `http://localhost:3000`. Keep its terminal running. Verify the database connection in another terminal:

```bash
curl -i http://localhost:3000/health
```

Expected: HTTP 200 and `{"status":"ok","db":"connected"}`.

## 5. Frontend installation and startup

Open a second terminal in the application directory:

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173` for development. Keep the backend running. For grading and the final demonstration, use the production build instructions below instead of the development server.
## 6. Demo accounts

| Role | Username | Password | Permissions |
| --- | --- | --- | --- |
| Viewer | `user` | `user` | Read existing clients, events, and services. |
| Editor | `admin` | `admin` | Read and manage records, including event registration and deregistration. |

These are course demonstration accounts only. The initialization script hashes their passwords before storing them in MongoDB.

## 7. Production build and local deployment (D2)

The grading setup uses a cloud-hosted MongoDB Atlas database and a locally running Express API and production frontend. No external frontend or API hosting URL has been confirmed.

Stop the frontend development server with Ctrl+C before starting the preview. From `frontend/`:

```bash
npm run build
npm run preview -- --host localhost --port 5173 --strictPort
```

The build generates `frontend/dist`. Open `http://localhost:5173` to test the compiled application. Port 5173 is specified to match the backend's configured CORS origin; Vite preview normally defaults to port 4173. Keep the backend running on port 3000.

## 8. MongoDB Atlas and CORS

The project uses a dedicated course database and a database user restricted to read/write access to `dataplatform`. Atlas network access must permit the grader's connection. The integration setup used `0.0.0.0/0` temporarily because the grader's IP was not known. This allows connection attempts from anywhere and is especially risky with public course credentials. Restrict access to approved IPs as soon as possible, use only disposable sample data, and rotate or disable database credentials and the JWT secret after grading. Publicly committed secrets must be treated as exposed.

The Express backend allows the single origin configured in `CORS_ORIGIN`. For local grading this is `http://localhost:5173`; the scheme, hostname, and port must match the browser origin exactly. CORS is not a substitute for API authentication or database access restrictions.

## 9. Testing and verification

From `backend/`, run the existing automated security check:

```bash
node s1-security-check.js
```

This uses mocked database models and checks authentication, role restrictions, and organization scoping for tested routes. The integration run ended with `ALL OK` and zero incorrectly scoped model calls. It is not a live cross-organization database test.

With the backend running:

```bash
curl -i http://localhost:3000/health
curl -i http://localhost:3000/clients
curl -i http://localhost:3000/nonexistent
```

Expected statuses are 200, 401, and 404 respectively. A live authenticated viewer GET to `/clients` returned 200, and a viewer POST to `/clients` returned 403. Manual development-server checks also verified viewer/editor login, session persistence on refresh, logout, and restricted frontend routes.

## 10. Known limitations and final verification

- Internet connectivity, valid Atlas credentials, and permitted network access are required for database operations.
- The frontend and API are documented for local grading; external application hosting has not been confirmed.
- The production build compiled successfully, but production preview and nested-route refresh still need confirmation.
- Mocked organization-scoping tests passed; a live two-organization isolation test has not been confirmed.
- The login route issues 30-day JWTs; shorter lifetimes and stronger account policies would be appropriate for production.
- Course-only demo credentials and temporary broad Atlas access are not appropriate for production use.
- Ensure the final configuration and documentation are merged into the default branch before grading.