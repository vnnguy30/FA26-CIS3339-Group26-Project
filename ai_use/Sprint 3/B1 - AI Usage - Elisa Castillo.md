# Backend Task B1 — Register and Deregister Rules

**Team member:** Elisa Castillo  
**AI tool:** Gemini (Google)  
**Dates:** [Add the dates you used Gemini]  
**Repo:** https://github.com/vnnguy30/FA26-CIS3339-Group26-Project.git

This is how I used AI while preparing my B1 work. The prompts are in my own words, and the responses are summarized. This record describes planning and test guidance; it does not claim that the AI changed code or that I ran the tests.

## 1. Understanding my assigned task

**User prompt:** Help me summarize the project files, focusing on what I need to complete B1: Register and Deregister Rules.

**Response:** The AI identified B1 as the backend endpoints that register a client for an event and deregister them. It summarized the required behavior: a second registration must leave only one attendee record and return HTTP 200 with `{ "message": "Already registered" }`. Deregistering someone who is not registered must return HTTP 200 with `{ "message": "Not registered" }` without crashing. Both the client and event must belong to the logged-in user’s organization; missing or cross-organization records return 404. The endpoints require authentication and the editor role.

## 2. Finding where to start

**User prompt:** I attached screenshots of the project files. Which specific files should I check for B1?

**Response:** Because the screenshots showed file names but not contents, the AI suggested starting in `backend/routes/` to find the existing register and deregister endpoints, then checking `backend/models/` to see how attendees are stored. It also suggested checking the authentication and organization helpers in `backend/auth/` and `backend/utils/`. At this point, it could identify likely locations but could not confirm the exact implementation from the screenshots alone.

## 3. Incorporating my teammate’s update

**User prompt:** My teammate posted an update about S1 Security and F4 editor guards. Summarize it and tell me what matters for B1.

**Response:** The update established that the register and deregister routes in `backend/routes/events.js` already had authentication, editor-role checks, and 404 checks. The remaining B1 work was the two required HTTP 200 responses for duplicate registration and deregistration of a client who is not registered. The AI advised me to pull `main` first and build on the current `events.js`, since my teammate had edited that file. It also highlighted the new `requireAuth`, `requireRole('editor')`, and `withOrg()` helpers, including `withOrg(filter, req, 'orgs')` for client queries. The older `authMiddleWare.js` had been deleted.

## 4. Planning how to verify B1

**User prompt:** What examples should I run to confirm my part of the project is correct?

**Response:** The AI proposed testing first-time registration, duplicate registration, successful deregistration, and deregistration of someone who was never registered. It also recommended testing missing records, cross-organization requests, requests without a token, and requests from a viewer. The key checks are that a duplicate request returns the required message without creating a second record, and that an unregistered client can be deregistered without an error. **These were suggested test cases, not results I had already verified.**

## 5. What the AI did vs. what I did

**AI helped with:** Summarizing the B1 requirements, locating likely files from screenshots, interpreting my teammate’s update, and creating a test checklist.

**I did / decided:** I provided the project materials, screenshots, and team update; asked follow-up questions specific to my assigned task; and identified `backend/routes/events.js` as the file to inspect and update. **[Add your implementation decisions and tests here after you complete them.]**

## What I learned

I learned how B1’s duplicate and missing-registration cases should behave, why organization checks must use the organization in the logged-in user’s token, and why I need to work from the latest `main` before editing a route my teammate changed. I also learned which successful, error, role, and cross-organization cases to test before considering B1 complete.
