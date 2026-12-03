# Backend

This implementation is for NodeJS based on [Express](https://expressjs.com/) and [MongoDB](https://www.mongodb.com/) and uses [mongoose](https://mongoosejs.com/) as the ODM.

## Project setup

Install all dependencies.

    npm install

### Before startup
You need to setup a MongoDB database (can be local or remote).

Make sure you have a collection named 'org' in your database that contains at least one organization with the orgid listed in your environment variable (see below).

An example document inside the org collec## Verifying S1: authentication, roles and organization isolation

These steps prove the three S1 rules on a running backend:

1. No token means `401`.
2. A viewer who changes data directly through the API gets `403`.
3. A user can only see their own organization's records (other organizations get `404` or an empty list).

**Before you start**

- The backend is running (`npm start` inside `backend`) and the database has been seeded (`npm run db:init`).
- Open a **second Git Bash terminal** and `cd` into the `backend` folder (step 5 reads `.env` from there).
- The commands below use the demo accounts `user`/`user` (viewer) and `admin`/`admin` (editor).
- Do not `echo` the tokens or open `.env` on screen. They are secrets.

### 1. Log in and save the tokens

```bash
API=http://localhost:3000
VIEWER=$(curl -s -X POST $API/users/login -H "Content-Type: application/json" -d '{"username":"user","password":"user"}' | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
EDITOR=$(curl -s -X POST $API/users/login -H "Content-Type: application/json" -d '{"username":"admin","password":"admin"}' | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
```

### 2. No token returns 401

```bash
curl -s -w "\nHTTP %{http_code}\n" $API/clients
```

Expected: `{"error":"No token, authorization denied"}` and `HTTP 401`.

### 3. A viewer cannot change data (403)

```bash
curl -s -w "\nHTTP %{http_code}\n" -X POST $API/clients -H "Authorization: Bearer $VIEWER" -H "Content-Type: application/json" -d '{"firstName":"Test","lastName":"Viewer"}'
```

Expected: `{"error":"You do not have permission to do this"}` and `HTTP 403`.

The same viewer can still read data:

```bash
curl -s -o /dev/null -w "viewer GET /clients: HTTP %{http_code}\n" $API/clients -H "Authorization: Bearer $VIEWER"
```

Expected: `HTTP 200`.

### 4. An editor is allowed past the role check

An editor deleting an ID that does not exist is not blocked by the role check. It reaches the route and gets a normal `404`, so no data is changed:

```bash
curl -s -o /dev/null -w "editor DELETE unknown id: HTTP %{http_code}\n" -X DELETE $API/clients/cccccccccccccccccccccccc -H "Authorization: Bearer $EDITOR"
```

Expected: `HTTP 404` (the viewer sending the same request gets `403`).

### 5. Organization isolation test

The organization comes from the token, not from the request. To act as a user from a different organization, sign a token with another `orgId`. This one-liner reads the secret from `.env` without printing it:

```bash
CLIENT_ID=$(curl -s $API/clients -H "Authorization: Bearer $VIEWER" | grep -o '"_id":"[a-f0-9]*"' | head -1 | cut -d'"' -f4)
OTHER=$(node -e "require('dotenv').config(); console.log(require('jsonwebtoken').sign({name:'admin',role:'editor',orgId:'bbbbbbbbbbbbbbbbbbbbbbbb'}, process.env.JWT_SECRET))")
```

Then ask for the same real client with each token:

```bash
curl -s -o /dev/null -w "own organization:   HTTP %{http_code}\n" $API/clients/id/$CLIENT_ID -H "Authorization: Bearer $VIEWER"
curl -s -o /dev/null -w "other organization: HTTP %{http_code}\n" $API/clients/id/$CLIENT_ID -H "Authorization: Bearer $OTHER"
curl -s -w "\nother organization list: HTTP %{http_code}\n" $API/clients -H "Authorization: Bearer $OTHER"
curl -s -o /dev/null -w "other organization PUT:    HTTP %{http_code}\n" -X PUT $API/clients/update/$CLIENT_ID -H "Authorization: Bearer $OTHER" -H "Content-Type: application/json" -d '{"firstName":"Hacked"}'
curl -s -o /dev/null -w "other organization DELETE: HTTP %{http_code}\n" -X DELETE $API/clients/$CLIENT_ID -H "Authorization: Bearer $OTHER"
```

Expected:

| Request | Result |
| --- | --- |
| Own organization, real client | `HTTP 200` |
| Other organization, same client ID | `HTTP 404` (the record is invisible to them) |
| Other organization, client list | `[]` and `HTTP 200` (an empty list, none of our clients) |
| Other organization, update the same client ID | `HTTP 404` (nothing is changed) |
| Other organization, delete the same client ID | `HTTP 404` (nothing is deleted) |

The other organization has the right role (editor) and a valid signature, but its token carries a different `orgId`, so every query is scoped away from our data. The `bbbb...` organization does not exist in the database. Nothing belongs to it.

### 6. Automated check (no database needed)

```bash
node s1-security-check.js
```

This script runs against fake models. It checks the 401 and 403 rules on every route and confirms every model call is scoped by the token's organization. Expected last line: `ALL OK`.tion in the DB could look like:
```
{
    "_id" : ObjectId("64e0380b3cc28d087655693b"),
    "name" : "Community Center"
}
```

The database also needs to contain users with hashed passwords and their role. We provide a sample script to create hashed passwords. Please read more about hased password with bcrypt https://heynode.com/blog/2020-04/salt-and-hash-passwords-bcrypt/. There should be at least one user with the viewer role and one with the editor role.

An example document inside the 'users' collection in the DB could look like:
```
{
    "_id" : ObjectId("64e03e5e3cc28d0886756963"),
    "username" : "marry",
    "role" : "editor",
    "password" : "$2b$10$Vt4jS2ORVImiuyhvAbS1DO8tnEUB0buUUadpFVoho6TfJXzKbRi8a",
    "org" : ObjectId("64e0380b3cc28d087655693b")
}
```

Setup a .env file with the following variables: MONGO_URL, PORT, ORG_ID, JWT_SECRET and CORS_ORIGIN

    MONGO_URL= that is the Mongo URL connection string
    PORT= e.g.3000
    ORG_ID = that is the orgid
    JWT_SECRET=this can be a randomly generated string. It is used to verify JWT tokens
    CORS_ORIGIN=the frontend address that is allowed to call the API, e.g. http://localhost:5173. If it is not set, the backend refuses all cross-origin requests

### Compiles and hot-reloads for development

To start up the backend for devlopment run:

    npm start

## Postman Documentation

More details about the API endpoints can be be found at <https://documenter.getpostman.com/view/25012176/2s9Y5Zv1xz>

## Verifying S1: authentication, roles and organization isolation

These steps prove the three S1 rules on a running backend:

1. No token means `401`.
2. A viewer who changes data directly through the API gets `403`.
3. A user can only see their own organization's records (other organizations get `404` or an empty list).

**Before you start**

- The backend is running (`npm start` inside `backend`) and the database has been seeded (`npm run db:init`).
- Open a **second Git Bash terminal** and `cd` into the `backend` folder (step 5 reads `.env` from there).
- The commands below use the demo accounts `user`/`user` (viewer) and `admin`/`admin` (editor).
- Do not `echo` the tokens or open `.env` on screen. They are secrets.

### 1. Log in and save the tokens

```bash
API=http://localhost:3000
VIEWER=$(curl -s -X POST $API/users/login -H "Content-Type: application/json" -d '{"username":"user","password":"user"}' | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
EDITOR=$(curl -s -X POST $API/users/login -H "Content-Type: application/json" -d '{"username":"admin","password":"admin"}' | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
```

### 2. No token returns 401

```bash
curl -s -w "\nHTTP %{http_code}\n" $API/clients
```

Expected: `{"error":"No token, authorization denied"}` and `HTTP 401`.

### 3. A viewer cannot change data (403)

```bash
curl -s -w "\nHTTP %{http_code}\n" -X POST $API/clients -H "Authorization: Bearer $VIEWER" -H "Content-Type: application/json" -d '{"firstName":"Test","lastName":"Viewer"}'
```

Expected: `{"error":"You do not have permission to do this"}` and `HTTP 403`.

The same viewer can still read data:

```bash
curl -s -o /dev/null -w "viewer GET /clients: HTTP %{http_code}\n" $API/clients -H "Authorization: Bearer $VIEWER"
```

Expected: `HTTP 200`.

### 4. An editor is allowed past the role check

An editor deleting an ID that does not exist is not blocked by the role check. It reaches the route and gets a normal `404`, so no data is changed:

```bash
curl -s -o /dev/null -w "editor DELETE unknown id: HTTP %{http_code}\n" -X DELETE $API/clients/cccccccccccccccccccccccc -H "Authorization: Bearer $EDITOR"
```

Expected: `HTTP 404` (the viewer sending the same request gets `403`).

### 5. Organization isolation test

The organization comes from the token, not from the request. To act as a user from a different organization, sign a token with another `orgId`. This one-liner reads the secret from `.env` without printing it:

```bash
CLIENT_ID=$(curl -s $API/clients -H "Authorization: Bearer $VIEWER" | grep -o '"_id":"[a-f0-9]*"' | head -1 | cut -d'"' -f4)
OTHER=$(node -e "require('dotenv').config(); console.log(require('jsonwebtoken').sign({name:'admin',role:'editor',orgId:'bbbbbbbbbbbbbbbbbbbbbbbb'}, process.env.JWT_SECRET))")
```

Then ask for the same real client with each token:

```bash
curl -s -o /dev/null -w "own organization:   HTTP %{http_code}\n" $API/clients/id/$CLIENT_ID -H "Authorization: Bearer $VIEWER"
curl -s -o /dev/null -w "other organization: HTTP %{http_code}\n" $API/clients/id/$CLIENT_ID -H "Authorization: Bearer $OTHER"
curl -s -w "\nother organization list: HTTP %{http_code}\n" $API/clients -H "Authorization: Bearer $OTHER"
curl -s -o /dev/null -w "other organization PUT:    HTTP %{http_code}\n" -X PUT $API/clients/update/$CLIENT_ID -H "Authorization: Bearer $OTHER" -H "Content-Type: application/json" -d '{"firstName":"Hacked"}'
curl -s -o /dev/null -w "other organization DELETE: HTTP %{http_code}\n" -X DELETE $API/clients/$CLIENT_ID -H "Authorization: Bearer $OTHER"
```

Expected:

| Request | Result |
| --- | --- |
| Own organization, real client | `HTTP 200` |
| Other organization, same client ID | `HTTP 404` (the record is invisible to them) |
| Other organization, client list | `[]` and `HTTP 200` (an empty list, none of our clients) |
| Other organization, update the same client ID | `HTTP 404` (nothing is changed) |
| Other organization, delete the same client ID | `HTTP 404` (nothing is deleted) |

The other organization has the right role (editor) and a valid signature, but its token carries a different `orgId`, so every query is scoped away from our data. The `bbbb...` organization does not exist in the database. Nothing belongs to it.

### 6. Automated check (no database needed)

```bash
node s1-security-check.js
```

This script runs against fake models. It checks the 401 and 403 rules on every route and confirms every model call is scoped by the token's organization. Expected last line: `ALL OK`.

## Event registration (B1)

A client is registered for an event by storing the client's id in that
event's `attendees` array. There is no separate registration document.

| Operation | Route | Requires |
| --- | --- | --- |
| Register | `PUT /events/register?event=<eventId>&client=<clientId>` | `requireAuth` + `requireRole('editor')` |
| Deregister | `PUT /events/deregister?event=<eventId>&client=<clientId>` | `requireAuth` + `requireRole('editor')` |

Both routes look up the event and the client through `withOrg()`, so the
organization always comes from the JWT and never from the query string. If
either record is missing, or belongs to a different organization, the
response is `404 { "error": "Not found" }`.

| Case | Status | Body |
| --- | --- | --- |
| Registered, first time | 200 | the updated event document |
| Already registered | 200 | `{ "message": "Already registered" }` |
| Deregistered, first time | 200 | the updated event document |
| Was not registered | 200 | `{ "message": "Not registered" }` |

Registering the same client twice is not an error and never stores a second
attendee: the route checks the array first, and the update uses `$addToSet`.
Deregistering a client who is not on the event is not an error either.

An event that still has attendees cannot be deleted and returns `409`.
Deregister everyone first.