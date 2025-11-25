# Step 4: Cross-Server Session Validation

## Workshop Goal
Demonstrate that it is possible to protect information in **Server2** using user sessions initiated with **Server1**.

This creates a centralized authentication system where Server1 manages authentication and sessions, and Server2 validates access by checking sessions with Server1.

---

## Architecture Overview

```
User Browser
    ↓ (with session cookie)
Request to Server2 (/products)
    ↓
Server2 extracts session ID from cookie
    ↓
Server2 → HTTP API call → Server1 (/api/validate-session)
    ↓
Server1 validates session ID
    ↓
    ├─→ Valid: Returns session data (username, lastAccess, visitCount)
    │   ↓
    │   Server2 displays protected page with user info
    │
    └─→ Invalid: Returns 401 Unauthorized
        ↓
        Server2 displays error + link to Server1 login
```

---

## Requirements

### 1. Server1: Session Validation API

Create a new **public HTTP API endpoint** on Server1:

**Endpoint:** `GET /api/validate-session`

**Parameters:**
- Query parameter: `sessionId` (string)
- OR Header: `X-Session-ID` (string)

**Response - Success (200 OK):**
```json
{
  "valid": true,
  "session": {
    "username": "alice",
    "lastAccess": "2025-11-25T12:40:56.994Z",
    "visitCount": 5
  }
}
```

**Response - Unauthorized (401):**
```json
{
  "valid": false,
  "error": "Invalid or expired session"
}
```

**Implementation Notes:**
- The endpoint should be accessible without authentication (public API)
- It validates the provided session ID against the in-memory session store
- Returns session data if valid, error if invalid or expired

---

### 2. Server2: Protected Page with Session Validation

Modify **Server2** to validate sessions before displaying content:

#### On Page Request (`GET /products`):

1. **Extract Session ID from Cookie**
   - Read the `connect.sid` cookie from the request
   - Parse to extract the session ID

2. **Call Server1 API**
   - Make HTTP request to Server1: `GET http://server1:3000/api/validate-session`
   - Send the session ID as a parameter

3. **Handle Response:**

   **If Successful (200 OK):**
   - Display the products page
   - Include personalized session information:
     ```html
     <div class="user-info">
       <p>Welcome, <strong>[username]</strong>!</p>
       <p>Last Access: [lastAccess]</p>
       <p>Visit Count: [visitCount]</p>
     </div>
     <h1>Product Page from Server2</h1>
     <!-- Product content here -->
     ```

   **If Unauthorized (401) or Error:**
   - Display error message
   - Show link to Server1 login page:
     ```html
     <div class="error-container">
       <h1>Access Denied</h1>
       <p>You must be logged in to view this page.</p>
       <a href="http://localhost:3000/">Login to Server1</a>
     </div>
     ```

---

## Technical Implementation Details

### Server1 Changes

**File:** `server1/index.js`

Add new API endpoint:
```javascript
// Public API endpoint to validate session
app.get('/api/validate-session', (req, res) => {
  const sessionId = req.query.sessionId || req.headers['x-session-id'];
  
  if (!sessionId) {
    return res.status(400).json({ 
      valid: false, 
      error: 'Session ID required' 
    });
  }
  
  // Get session from store
  const sessionStore = req.sessionStore;
  sessionStore.get(sessionId, (err, session) => {
    if (err || !session || !session.username) {
      return res.status(401).json({ 
        valid: false, 
        error: 'Invalid or expired session' 
      });
    }
    
    // Return session data
    res.json({
      valid: true,
      session: {
        username: session.username,
        lastAccess: session.lastAccess,
        visitCount: session.visitCount
      }
    });
  });
});
```

### Server2 Changes

**File:** `server2/index.js`

1. **Install required dependencies:**
   ```bash
   npm install cookie-parser node-fetch
   ```

2. **Implement session validation:**
   ```javascript
   const express = require('express');
   const cookieParser = require('cookie-parser');
   const fetch = require('node-fetch');
   const app = express();
   const PORT = 3000;

   app.use(cookieParser());

   // Helper function to validate session with Server1
   async function validateSession(sessionId) {
     try {
       const response = await fetch(
         `http://server1:3000/api/validate-session?sessionId=${sessionId}`
       );
       
       if (response.ok) {
         return await response.json();
       }
       return { valid: false };
     } catch (error) {
       console.error('Error validating session:', error);
       return { valid: false };
     }
   }

   app.get('/products', async (req, res) => {
     // Extract session ID from cookie
     const cookies = req.cookies;
     const sessionCookie = cookies['connect.sid'];
     
     if (!sessionCookie) {
       return res.send(getUnauthorizedPage());
     }
     
     // Parse session ID (remove 's:' prefix and signature)
     const sessionId = sessionCookie.split('.')[0].substring(2);
     
     // Validate session with Server1
     const validation = await validateSession(sessionId);
     
     if (validation.valid) {
       res.send(getProductsPage(validation.session));
     } else {
       res.send(getUnauthorizedPage());
     }
   });
   ```

3. **HTML Templates:**
   ```javascript
   function getProductsPage(session) {
     return `
       <!DOCTYPE html>
       <html>
       <head>
         <title>Products - Server2</title>
         <style>
           body { font-family: Arial; max-width: 800px; margin: 50px auto; padding: 20px; }
           .user-info { background: #e7f3ff; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
           .products { background: white; padding: 20px; }
         </style>
       </head>
       <body>
         <div class="user-info">
           <p>👤 Welcome, <strong>${session.username}</strong>!</p>
           <p>🕐 Last Access: ${new Date(session.lastAccess).toLocaleString()}</p>
           <p>📊 Visit Count: ${session.visitCount}</p>
         </div>
         <div class="products">
           <h1>Product Page from Server2</h1>
           <p>This is protected content that requires authentication from Server1.</p>
           <h2>Available Products:</h2>
           <ul>
             <li>Product A - $29.99</li>
             <li>Product B - $49.99</li>
             <li>Product C - $79.99</li>
           </ul>
         </div>
       </body>
       </html>
     `;
   }

   function getUnauthorizedPage() {
     return `
       <!DOCTYPE html>
       <html>
       <head>
         <title>Access Denied - Server2</title>
         <style>
           body { font-family: Arial; max-width: 600px; margin: 100px auto; text-align: center; }
           .error-container { background: #f8d7da; padding: 30px; border-radius: 8px; }
           h1 { color: #721c24; }
           a { display: inline-block; margin-top: 20px; padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 4px; }
           a:hover { background: #0056b3; }
         </style>
       </head>
       <body>
         <div class="error-container">
           <h1>🔒 Access Denied</h1>
           <p>You must be logged in to view this page.</p>
           <a href="http://localhost:3000/">Login to Server1</a>
         </div>
       </body>
       </html>
     `;
   }
   ```

---

## Testing the Implementation

### Test Flow:

1. **Start without login:**
   ```bash
   curl http://localhost:3000/products
   ```
   Expected: Unauthorized page with login link

2. **Login to Server1:**
   ```bash
   curl -X POST http://localhost:3000/login \
     -H "Content-Type: application/json" \
     -d '{"username":"alice","password":"pass123"}' \
     -c cookies.txt
   ```

3. **Access Server2 with session:**
   ```bash
   curl -b cookies.txt http://localhost:3000/products
   ```
   Expected: Products page with user info (alice, visit count, etc.)

4. **Verify API directly:**
   ```bash
   # Get session ID from cookie and test API
   curl "http://localhost:3000/api/validate-session?sessionId=YOUR_SESSION_ID"
   ```

---

## Security Considerations

### ✅ Implemented:
- Server1 validates all session requests
- Server2 cannot access session store directly (isolation)
- Session data transmitted over internal Docker network

### ⚠️ Production Recommendations:
- Use HTTPS for all communication
- Implement API authentication between servers (API keys)
- Add rate limiting to validation endpoint
- Consider using Redis for shared session store
- Implement session signing/encryption

---

## Workshop Demonstration Points

This implementation demonstrates:

1. **Centralized Authentication**: Server1 is the single source of truth for sessions
2. **Service Isolation**: Server2 doesn't need session middleware or storage
3. **API-Based Validation**: Clean API contract between services
4. **Security**: Session validation before accessing protected content
5. **User Experience**: Seamless cross-service authentication
6. **Microservices Pattern**: Services communicate via APIs

---

## Expected Behavior

### Scenario 1: User Not Logged In
1. User visits `http://localhost:3000/products`
2. Server2 detects no session cookie
3. Server2 displays "Access Denied" page
4. User clicks link to login
5. User logs in on Server1
6. User can now access products

### Scenario 2: User Logged In
1. User already logged in to Server1
2. User visits `http://localhost:3000/products`
3. Server2 validates session with Server1
4. Server1 confirms valid session
5. Server2 displays products page with personalized info
6. Visit count increments

### Scenario 3: Session Expired
1. User's session expires (after 15 minutes)
2. User tries to access products
3. Server1 API returns 401 Unauthorized
4. Server2 shows "Access Denied" page
5. User must log in again

---

## Files to Modify

| File | Changes Required |
|------|-----------------|
| `server1/index.js` | Add `/api/validate-session` endpoint |
| `server2/index.js` | Add session validation, update `/products` route |
| `server2/package.json` | Add `cookie-parser` and `node-fetch` dependencies |
| `server2/Dockerfile` | Rebuild to install new dependencies |

---

## Success Criteria

✅ Server1 exposes public API to validate sessions
✅ Server2 validates sessions before showing content
✅ Logged-in users see personalized product page
✅ Non-logged-in users see error and login link
✅ Session data (username, visitCount) displayed on Server2
✅ Cross-server communication works within Docker network
✅ Proper error handling for invalid/expired sessions
