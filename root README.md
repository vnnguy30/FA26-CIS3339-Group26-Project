# Data Platform Project Setup

This project has been developed over time by students in the CIS 4339 course.

The current iteration is based on development done by:
* Jeremy Griffith and Edwin Charly in Spring of 2023
* Elliot Farmer Garcia, Agatha	Molski and Chris Blanco in Fall of 2022.

## Requirements

This project uses NodeJS, VUEJS and MongoDB.

## Backend Node Application
```
cd backend
```
Follow instructions in backend README for setup and running as a local instance.

## Frontend Vue 3 Application
```
cd frontend
```
Follow instructions in frontend README for setup and running as a local instance.


## How do you deploy this project?

Our team runs the project **locally**. It is not hosted on a public service. The database is hosted in the cloud on MongoDB Atlas.

Quick start, from the `CIS-3339-Project` folder, using two terminals:

    # Terminal 1: backend (first time only: npm install and npm run db:init)
    cd backend
    npm install
    npm run db:init
    npm start

    # Terminal 2: frontend
    cd frontend
    npm install
    npm run build
    npm run preview

Then open http://localhost:5173 and log in with either account (all lowercase):

| Role | Username | Password |
| --- | --- | --- |
| Editor | `admin` | `admin` |
| Viewer | `user` | `user` |

The `.env` files for the backend and frontend (including the MongoDB connection string) are committed and were also submitted through Canvas. Detailed steps, environment variables and troubleshooting are in `backend/README.md` and `frontend/README.md`.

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