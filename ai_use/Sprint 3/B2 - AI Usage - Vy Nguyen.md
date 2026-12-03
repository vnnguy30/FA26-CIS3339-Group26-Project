# Backend Task B2 — Centralized Error Handling and Health Check

**Team member:** Vy Nguyen  
**AI tool:** Claude (Anthropic)  
**Dates:** Nov 12 – Dec 2, 2026  
**Branches:** b2-error-handling (merged in PR #4), b2-review-fixes  
**Repo:** https://github.com/vnnguy30/FA26-CIS3339-Group26-Project.git

This is how I used AI for B2. The prompts are in my own words and the responses are summarized. The AI suggested code and explained it step by step; I typed it into the project, ran every test myself in PowerShell, and committed the changes.

## 1. Health check

**User prompt:** Guide me step by step.

**Response:** The AI explained `mongoose.connection.readyState` and suggested a `GET /health` route that returns `{ "status": "ok", "db": "connected" }` (or 503 when the database is down) without requiring login.

## 2. Centralized error handler

**User prompt:** (After reading the old handler) What needs to change?

**Response:** The AI pointed out the old handler sent plain text and logged the whole request. It suggested one Express error handler registered after all routes that always returns `{ "error": "message" }`, maps Mongoose validation errors and invalid ids to 400, unknown routes to 404, and hides details for 500 errors (logged on the server only). It also suggested a small `utils/httpError.js` helper so every route can call `next(httpError(404, 'Not found'))`.

## 3. Updating the route files

**User prompt:** How do I change the routes to use the handler?

**Response:** The AI gave find-and-replace tables for `clients.js`, `events.js`, `services.js`, `org.js` and `users.js`, changed "not found" responses from 400 to 404, used 409 for conflicts, and made a failed login return the same 401 message for a wrong username or password. It told me to leave the "already registered" line for the B1 teammate. It also caught an `await` in the services delete route that was outside a `try`, and a missing 404 in the event update route.

## 4. How I verified it

I ran `npm run db:init`, logged in as admin with PowerShell `Invoke-RestMethod`, and tested each case:

| Test | Result |
| --- | --- |
| `GET /health` | 200 `{"status":"ok","db":"connected"}` |
| Unknown route | 404 `{"error":"Route not found"}` |
| Bad `searchBy` | 400 `{"error":"Invalid searchBy"}` |
| Client / event / service not found | 404 |
| Invalid id (`/clients/id/abc`) | 400 `{"error":"Invalid id"}` |
| Create client with empty body | 400 with validation messages |
| Broken JSON body | 400 `{"error":"Invalid JSON"}` |
| Wrong login | 401 `{"error":"Invalid username or password"}` |
| Temporary `/boom` route (removed after) | 500, secret message hidden |
| Search with `(` | 200 `[]` (was 500 before the fix) |

The duplicate-key (409) mapping is in the handler, but there is no route that creates duplicates, so I could not trigger it.

## 5. What the AI did vs. what I did

**AI helped with:** explaining Express error middleware, suggesting the handler, helpers and route changes.

**I did / decided:** chose B2, typed all the code, ran every test, writing the PowerShell test commands, and reading server errors to debug, opened and merged the pull request, and made the review fixes.

## What I learned

How Express error-handling middleware works (four parameters, registered after routes), how to send consistent JSON errors with the right status codes, why 500 errors should hide details, how to test an API from PowerShell without the UI, and why user input must be escaped before it is used in a regular expression.