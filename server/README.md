<h2>Auth Endpoints</h2>


POST /api/auth/register

Create a new user account.

POST /api/auth/login

Log in and get a token (JWT / session).

POST /api/auth/logout (optional but good)

Invalidate token / clear auth cookie.


=======================================

<h2>User Endpoints (minimal)</h2>

GET /api/users/me (optional if you don’t want separate from /me above)

Fetch profile of logged-in user.

PUT /api/users/me (optional)

Update profile info like name, email (not password).

PUT /api/users/me/password (optional but realistic)

Change password.

=======================================


Todo Endpoints (CRUD)

GET /api/todos

Get all todos for the logged-in user (with filters later if needed).

POST /api/todos

Create a new todo for the logged-in user.

GET /api/todos/:id

Get a single todo by ID (only if it belongs to that user).

PUT /api/todos/:id

Update the whole todo (title, description, status, etc.).

DELETE /api/todos/:id

Delete a specific todo.

=====================================

Useful Optional Todo Actions

PATCH /api/todos/:id/complete

Mark a todo as completed.

PATCH /api/todos/:id/incomplete

Mark a todo as not completed.

DELETE /api/todos (optional)

Delete multiple todos at once (e.g., all completed) using query params or body.