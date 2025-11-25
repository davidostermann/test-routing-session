const express = require('express');
const session = require('express-session');
const path = require('path');
const app = express();
const PORT = 3000;

// View engine configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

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

// Route to create/renew session
app.post('/session/start', (req, res) => {
  req.session.regenerate((err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to create session' });
    }
    req.session.createdAt = new Date().toISOString();
    req.session.save((err) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to save session' });
      }
      res.json({ 
        sessionId: req.sessionID,
        message: 'Session created/renewed successfully' 
      });
    });
  });
});

// Route to destroy session
app.post('/session/destroy', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to destroy session' });
    }
    res.clearCookie('connect.sid');
    res.json({ message: 'Session destroyed successfully' });
  });
});

// Route to check session status
app.get('/session/status', (req, res) => {
  if (req.session && req.session.createdAt) {
    res.json({
      active: true,
      sessionId: req.sessionID,
      createdAt: req.session.createdAt
    });
  } else {
    res.json({ active: false });
  }
});

// Main page with session UI
app.get('*', (req, res) => {
  res.render('index');
});

app.listen(PORT, () => {
  console.log(`Server1 is running on port ${PORT}`);
});
