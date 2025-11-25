# Step 2: Add User Session to Server1

Enhance the existing information system by adding **user session management** to **Server1**:

---

## Requirements

### 1. Session Handling
- Implement sessions in **Server1** using **Express-session** or similar middleware.
- Sessions should:
  - Be stored **in memory** on the server.
  - Use **cookies** in the browser to maintain session state.
  - Apply to the **entire domain** (reverse proxy and routing should not break session continuity).
- Configure session cookies with:
  - `httpOnly: true`
  - A reasonable expiration time (e.g., 15 minutes).
  - Secure settings for production.

### 2. UI Changes
- Modify the HTML page served by **Server1** to include:
  - A **button to open/create or renew a session**.
  - A **button to close the session**.
- When a session is active, display:
  ```
  Session Active: [Session ID]
  ```
- When no session exists, display:
  ```
  No active session.
  ```

### 3. Behavior
- Clicking **Open/Renew Session**:
  - Creates a new session if none exists.
  - Renews the existing session if one is active.
- Clicking **Close Session**:
  - Destroys the session on the server.
  - Clears the cookie in the browser.

### 4. Technical Notes
- Keep the session logic simple and **in-memory** (no external DB).
- Ensure the reverse proxy does not strip cookies or session headers.
- Update Dockerfile and Docker Compose if any new dependencies are added.
