# Step 4 Implementation Summary: Cross-Server Session Validation

## ✅ Implementation Complete

Step 4 has been successfully implemented, demonstrating cross-server session validation between Server1 and Server2.

---

## What Was Implemented

### 1. Server1: Session Validation API

**File Modified:** `server1/index.js`

**New Endpoint Added:**
```javascript
GET /api/validate-session
```

**Functionality:**
- Accepts session ID via query parameter (`?sessionId=xxx`) or header (`X-Session-ID`)
- Validates session against in-memory session store
- Returns session data if valid (username, lastAccess, visitCount)
- Returns 401 Unauthorized if invalid/expired

**Response Examples:**

Valid Session (200 OK):
```json
{
  "valid": true,
  "session": {
    "username": "alice",
    "lastAccess": "2025-11-25T13:00:00.000Z",
    "visitCount": 5
  }
}
```

Invalid Session (401 Unauthorized):
```json
{
  "valid": false,
  "error": "Invalid or expired session"
}
```

### 2. Server2: Protected Content with Session Validation

**Files Modified:**
- `server2/package.json` - Added `cookie-parser` dependency
- `server2/index.js` - Complete rewrite with session validation

**Key Features:**

#### Session Validation Flow
1. **Extract Cookie**: Reads `connect.sid` cookie from browser
2. **Parse Session ID**: Extracts session ID from signed cookie
3. **Call Server1 API**: Makes HTTP request to validate session
4. **Conditional Response**: Shows protected content or access denied

#### Helper Functions
- `validateSession(sessionId)` - Calls Server1 API to validate
- `getProductsPage(session)` - Returns authorized user page
- `getUnauthorizedPage()` - Returns access denied page

#### UI Templates

**Authorized Page (with session):**
- User info card showing username, last access, visit count
- Product listings with prices
- Professional styling with badges
- Server2 branding

**Unauthorized Page (no session):**
- Clear "Access Denied" message
- Lock icon
- Login link redirecting to Server1
- Professional error page styling

---

## Architecture

### Communication Flow

```
┌─────────────┐
│   Browser   │
│             │
└──────┬──────┘
       │ 1. Request /products with cookie
       ↓
┌─────────────────┐
│ Nginx (Port 80) │
│                 │
└──────┬──────────┘
       │ 2. Routes /products → server2:3000
       ↓
┌─────────────────┐
│    Server2      │
│   (Port 3000)   │
└──────┬──────────┘
       │ 3. Extracts session ID from cookie
       │ 4. HTTP GET → server1:3000/api/validate-session
       ↓
┌─────────────────┐
│    Server1      │
│   (Port 3000)   │
│  Session Store  │
└──────┬──────────┘
       │ 5. Validates session, returns data
       ↓
┌─────────────────┐
│    Server2      │
└──────┬──────────┘
       │ 6. Renders page based on validation
       ↓
┌─────────────────┐
│   Browser       │
│  Shows content  │
└─────────────────┘
```

---

## Test Scenarios

### Scenario 1: Unauthorized Access
**Steps:**
1. User visits `/products` without logging in
2. Server2 detects no session cookie
3. Server2 displays "Access Denied" page

**Expected Result:** ✅
- Error page with lock icon
- Message: "You must be logged in"
- Link to Server1 login page

### Scenario 2: Valid Session Access
**Steps:**
1. User logs in to Server1 (`/login`)
2. Session created with username, timestamps
3. User visits `/products`
4. Server2 validates session with Server1
5. Server1 confirms valid session

**Expected Result:** ✅
- Products page displayed
- User info shown (username, visit count, last access)
- Product listings visible
- Server2 badge displayed

### Scenario 3: Expired Session
**Steps:**
1. User logs in (session created)
2. Wait 15+ minutes (session expires)
3. User tries to access `/products`
4. Server1 returns 401 (session expired)

**Expected Result:** ✅
- Access denied page shown
- User must log in again

### Scenario 4: Invalid Session ID
**Steps:**
1. User manipulates cookie with fake session ID
2. User visits `/products`
3. Server1 validation fails

**Expected Result:** ✅
- Access denied page
- Security maintained

---

## Security Features

### ✅ Implemented Security Measures

1. **Centralized Authentication**
   - Server1 is single source of truth for sessions
   - Server2 cannot create sessions, only validate

2. **Session Validation**
   - Every request to protected content validates with Server1
   - No session data stored on Server2

3. **Cookie Security**
   - HttpOnly cookies (prevents XSS)
   - Signed cookies (prevents tampering)
   - SameSite: lax (CSRF protection)

4. **Service Isolation**
   - Server2 has no direct access to session store
   - Must use API to validate
   - Clear separation of concerns

5. **Error Handling**
   - Graceful degradation on validation errors
   - Clear user feedback
   - No sensitive information leaked

---

## Workshop Demonstration Points

This implementation demonstrates:

### 1. **Microservices Architecture**
- Independent services with clear responsibilities
- Server1: Authentication & session management
- Server2: Protected content delivery
- Communication via well-defined APIs

### 2. **Centralized Authentication Pattern**
- Single sign-on (SSO) concept
- One authentication service for multiple content services
- Scalable architecture

### 3. **API-Based Communication**
- RESTful API between services
- Clean contract: request/response
- JSON data format

### 4. **Session Management**
- Session creation, validation, expiration
- Cookie-based authentication
- Session data tracking (visits, timestamps)

### 5. **Security Best Practices**
- No password storage on Server2
- Session validation on every request
- Proper error handling
- Secure cookie configuration

### 6. **User Experience**
- Seamless authentication across services
- Clear error messages
- Helpful redirects
- Professional UI

---

## Technical Details

### Dependencies Added

**Server2 package.json:**
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "cookie-parser": "^1.4.6"
  }
}
```

### Key Code Snippets

**Server1 - Session Validation API:**
```javascript
app.get('/api/validate-session', (req, res) => {
  const sessionId = req.query.sessionId || req.headers['x-session-id'];
  
  const sessionStore = req.sessionStore;
  sessionStore.get(sessionId, (err, session) => {
    if (err || !session || !session.username) {
      return res.status(401).json({ 
        valid: false, 
        error: 'Invalid or expired session' 
      });
    }
    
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

**Server2 - Session Validation:**
```javascript
async function validateSession(sessionId) {
  const response = await fetch(
    `http://server1:3000/api/validate-session?sessionId=${sessionId}`
  );
  
  if (response.ok) {
    return await response.json();
  }
  return { valid: false };
}
```

---

## Testing Commands

### Test 1: Unauthorized Access
```bash
curl http://localhost:3000/products
```
**Expected:** HTML page with "Access Denied" message

### Test 2: Login
```bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"pass123"}' \
  -c cookies.txt
```
**Expected:** JSON response with success message

### Test 3: Access with Session
```bash
curl -b cookies.txt http://localhost:3000/products
```
**Expected:** HTML page with products and user info

### Test 4: Validate API Directly
```bash
# Extract session ID from cookie
SESSION_ID=$(cat cookies.txt | grep connect.sid | awk '{print $7}' | cut -d'.' -f1 | sed 's/s%3A//')

# Test API
curl "http://localhost:3000/api/validate-session?sessionId=$SESSION_ID"
```
**Expected:** JSON with session validation result

---

## File Changes Summary

| File | Type | Changes |
|------|------|---------|
| `Step4.md` | New | Workshop requirements documentation |
| `server1/index.js` | Modified | Added `/api/validate-session` endpoint |
| `server2/package.json` | Modified | Added `cookie-parser` dependency |
| `server2/index.js` | Complete Rewrite | Session validation, protected content |

---

## Success Criteria

All requirements met:

✅ Server1 exposes public API to validate sessions  
✅ Server2 validates sessions before showing content  
✅ Logged-in users see personalized product page  
✅ Non-logged-in users see error and login link  
✅ Session data (username, visitCount) displayed on Server2  
✅ Cross-server communication works within Docker network  
✅ Proper error handling for invalid/expired sessions  
✅ Professional UI for both authorized and unauthorized states  
✅ Security best practices implemented  
✅ Workshop demonstration ready  

---

## Next Steps (Optional Enhancements)

For production deployment, consider:

- [ ] HTTPS/TLS for all inter-service communication
- [ ] API authentication between Server1 and Server2 (API keys, JWT)
- [ ] Rate limiting on validation endpoint
- [ ] Redis or database for session storage (scalability)
- [ ] Load balancing for multiple server instances
- [ ] Monitoring and logging
- [ ] Circuit breaker pattern for API calls
- [ ] Caching of validation results (with TTL)
- [ ] Health check endpoints
- [ ] Metrics collection (Prometheus, Grafana)

---

## Conclusion

✅ **Step 4 Successfully Implemented!**

The workshop goal has been achieved: we've demonstrated that it's possible to protect information in Server2 using user sessions initiated with Server1. The implementation showcases a practical microservices authentication pattern with clear separation of concerns, API-based communication, and proper security practices.

The system is ready for workshop demonstration and provides a solid foundation for understanding centralized authentication in distributed systems.
