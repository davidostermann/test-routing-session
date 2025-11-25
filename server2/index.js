const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const app = express();
const PORT = 3000;

// View engine configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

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

// Products route with session validation
app.get('/products', async (req, res) => {
  // Extract session ID from cookie
  const cookies = req.cookies;
  const sessionCookie = cookies['connect.sid'];
  
  if (!sessionCookie) {
    console.log('No session cookie found');
    return res.render('unauthorized');
  }
  
  // Parse session ID (remove 's:' prefix and signature)
  // Format is: s:sessionId.signature
  const sessionId = sessionCookie.split('.')[0].substring(2);
  
  console.log(`Validating session: ${sessionId}`);
  
  // Validate session with Server1
  const validation = await validateSession(sessionId);
  
  if (validation.valid) {
    console.log(`Session valid for user: ${validation.session.username}`);
    res.render('products', { session: validation.session });
  } else {
    console.log('Session validation failed');
    res.render('unauthorized');
  }
});

app.listen(PORT, () => {
  console.log(`Server2 is running on port ${PORT}`);
});
