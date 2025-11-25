# Step 3: Add Information to Session and Simple Login

Enhance the existing session management in **Server1** by allowing storage of user-specific information and requiring a simple login mechanism.

---

## Requirements

### 1. Session Data
- Extend the session object to include:
  - `username` (string)
  - `lastAccess` (timestamp)
  - `visitCount` (integer)
- Initialize these fields when a session is created.
- Update `lastAccess` and increment `visitCount` on each page load.

### 2. Login Functionality
- Add a login form to the HTML page served by **Server1**:
  - Fields: `username` and `password`.
  - A **Login** button.
- Validate credentials against three hard-coded username/password pairs in the code (for demo purposes).
- Example:
  ```javascript
  const users = [
    { username: 'alice', password: 'pass123', personalInformation: 'Je suis Alice au pays des merveilles' },
    { username: 'bob', password: 'secret456', personalInformation: 'Je suis Bob Denard, un celebre mercenaire sanguinaire'  },
    { username: 'charlie', password: 'demo789', personalInformation: 'Je suis propriétaire d\'une chcolaterie'  }
  ];
  ```
- If login succeeds:
  - Store `username` in the session.
  - Initialize `visitCount` and `lastAccess`.
- If login fails:
  - Display an error message.

### 3. UI Changes
- When **logged in**:
  - Show session details:
    ```
    Session Active:
    Username: [username]
    Last Access: [timestamp]
    Visit Count: [count]
    Secret information: [personalInformation]
    ```
  - Show **Logout** button to destroy the session.
- When **not logged in**:
  - Show the login form.

### 4. Behavior
- **Login**:
  - Creates or updates the session with user info.
- **Logout**:
  - Destroys the session and clears cookies.
- **Session Renewal**:
  - Preserves user info but refreshes expiration.

### 5. Technical Notes
- Keep session storage **in-memory**.
- Ensure the reverse proxy does not strip cookies or session headers.
- Update Dockerfile if new dependencies are added (e.g., body-parser for form handling).
