const express = require('express');
const session = require('express-session');
const path = require('path');
const app = express();
const PORT = 3000;

// Hardcoded users for demo purposes
const users = [
  { username: 'alice', password: 'pass123' },
  { username: 'bob', password: 'secret456' },
  { username: 'charlie', password: 'demo789' }
];

// View engine configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration
app.use(session({
  secret: 'your-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 15 * 60 * 1000, // 15 minutes
    sameSite: 'lax'
  }
}));

// Middleware to update lastAccess and visitCount
app.use((req, res, next) => {
  if (req.session && req.session.username) {
    req.session.lastAccess = new Date().toISOString();
    req.session.visitCount = (req.session.visitCount || 0) + 1;
  }
  next();
});

// Login route
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  // Validate credentials
  const user = users.find(u => u.username === username && u.password === password);
  
  if (user) {
    // Successful login
    req.session.regenerate((err) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to create session' });
      }
      
      // Initialize session data
      req.session.username = username;
      req.session.lastAccess = new Date().toISOString();
      req.session.visitCount = 1;
      
      req.session.save((err) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to save session' });
        }
        res.json({ 
          success: true,
          message: 'Login successful',
          username: username
        });
      });
    });
  } else {
    // Failed login
    res.status(401).json({ 
      success: false,
      error: 'Invalid username or password' 
    });
  }
});

// Logout route
app.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to logout' });
    }
    res.clearCookie('connect.sid');
    res.json({ success: true, message: 'Logged out successfully' });
  });
});

// Route to check session status
app.get('/session/status', (req, res) => {
  if (req.session && req.session.username) {
    res.json({
      active: true,
      loggedIn: true,
      sessionId: req.sessionID,
      username: req.session.username,
      lastAccess: req.session.lastAccess,
      visitCount: req.session.visitCount
    });
  } else {
    res.json({ 
      active: false,
      loggedIn: false 
    });
  }
});

// Public API endpoint to validate session (for Server2)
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

// Main page with session UI
app.get('*', (req, res) => {
  res.render('index');
});

app.listen(PORT, () => {
  console.log(`Server1 is running on port ${PORT}`);
});
