# **Security & Frontend Tasks S1 \+ F4 — Backend Security & Editor Guard**

**Team member:** Ambar Pineda  
**AI tool:** Claude  
**Dates:** 11/19/26  
**Repo:** [https\://github.com/vnnguy30/FA26-CIS3339-Group26-Project.git](https://www.google.com/search?q=https://github.com/vnnguy30/FA26-CIS3339-Group26-Project.git)

## **1\. Understanding my assigned task**

**User prompt:** I am working on sprint 3\. For sprint 3 I am working on S1 Security, plus finishing the F4 editor guard (requires Editor). Vy has already done her part: B2 is done and the PR is up... For S1/B1; just use next (httpError(404, 'Not found')) and it gets auto-formatted to { "error": ... } The login message is already fixed too, so no need to redo it  
**Response:** The AI unpacked the project files, built the S1 backend security middleware (requireAuth.js, requireRole.js, withOrg.js) and F4 router guard, reviewed Vy's B2 changes, and tested the backend logic using a stubbed model layer to verify 401/403 status codes and org isolation.

## **2\. Finding where to start**

**User prompt:** Can you guide me what files are new and which ones I need to replace, the ones for replacement please explain the changes you've done? I don't want to accidentally delete anything.  
**Response:** The AI provided a file-by-file breakdown separating new files to add (requireAuth.js, requireRole.js, withOrg.js), full route files to replace (clients.js, events.js, services.js), manual edits to apply (app.js, users.js, frontend/src/router/index.js), and the old authMiddleware.js file to safely delete afterward.

## **3\. Troubleshooting and applying the F4 router guard**

**User prompt:** I think theres a logic error / What files do I need to make these changes and give me their file paths  
**Response:** After seeing screenshots showing a viewer could still access the forms via direct URL, the AI saw that the changes had not been saved properly in frontend/src/router/index.js and provided the complete updated router file with requiresEditor: true meta tags and the router.beforeEach role check.

## **4\. Planning how to verify S1 and F4**

**User prompt:** Can you write the code for gitbash instead / How to run?  
**Response:** The AI walked me through multi-terminal Git Bash curl commands and browser tests to confirm the database didn't need a reset, verify authMiddleware had no remaining imports, test 401/403 responses for unauthenticated and viewer users, check cross-org 404 isolation, and confirm that /clientform, /eventform, and /serviceform redirected viewers while allowing admins.

## **5\. What the AI did vs. what I did**

**AI helped with:** Generating the new authentication and org-scoping modules, rewriting the route files, debugging syntax and router issues from my screenshots, and writing Git Bash verification scripts.  
**I did / decided:** I integrated the generated files and manual edits into the codebase, ran the local backend and frontend servers, executed the browser and Git Bash tests, verified the acceptance criteria against the project repository, and committed the changes.

## **What I learned**

By doing this task, I learned how to enforce role-based access control and multi-tenant organization isolation on both the backend and frontend. Specifically, I learned how JWT claims (orgId) prevent cross-organization data leaks on the server and why frontend route guards (router.beforeEach) are necessary alongside hidden UI links to stop unauthorized users from accessing restricted pages via direct URLs.

# **Bug Fixing and Auditing**

## **1\. Final code audit, bug fixes, and merge verification**

**User prompt:** Double check that everything looks good / Yes please do that / Should I still use your original zip file that you gave me to help fix up some things??

**Response:** The AI ran a full-project audit against the specifications, identified three bugs (the header org name reading orgData.value.name instead of a string, the dashboard error box rendering blank, and seeded phone numbers failing 10-digit validation) along with search regex-escaping and .DS\_Store cleanup, and after my teammates merged their pull requests, provided a targeted changed-files-only.zip so I wouldn't overwrite their work.

## **2\. What the AI did vs. what I did**

**AI helped with:** Generating the new authentication and org-scoping modules, rewriting the route files, debugging syntax and router issues from my screenshots, writing Git Bash verification scripts, and auditing the final codebase for edge-case bugs and merge conflicts.

**I did / decided:** I integrated the generated files and manual edits into the codebase, ran the local backend and frontend servers, executed the browser and Git Bash tests, cleaned up repository .DS\_Store files, reviewed and merged my teammates' pull requests, and carefully applied only the final non-conflicting bug fixes.

## **What I learned**

By doing this task, I learned how to enforce role-based access control and multi-tenant organization isolation on both the backend and frontend. Specifically, I learned how JWT claims (orgId) prevent cross-organization data leaks on the server, why frontend route guards (router.beforeEach) are necessary alongside hidden UI links, and how to safely audit and integrate bug fixes across active team branches without overwriting teammates' pull requests.

