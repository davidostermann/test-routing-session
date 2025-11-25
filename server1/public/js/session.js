// UI Elements
const loginForm = document.getElementById('loginForm');
const sessionInfo = document.getElementById('sessionInfo');
const loadingState = document.getElementById('loadingState');
const errorMessage = document.getElementById('errorMessage');

// Check session status and update UI
async function checkSession() {
  try {
    const response = await fetch('/session/status');
    const data = await response.json();
    
    // Hide loading state
    loadingState.style.display = 'none';
    
    if (data.loggedIn) {
      // Show session info, hide login form
      displaySessionInfo(data);
      sessionInfo.style.display = 'block';
      loginForm.style.display = 'none';
    } else {
      // Show login form, hide session info
      sessionInfo.style.display = 'none';
      loginForm.style.display = 'block';
    }
  } catch (error) {
    console.error('Error checking session:', error);
    loadingState.style.display = 'none';
    loginForm.style.display = 'block';
  }
}

// Display session information
function displaySessionInfo(data) {
  document.getElementById('displayUsername').textContent = data.username;
  document.getElementById('displayLastAccess').textContent = new Date(data.lastAccess).toLocaleString();
  document.getElementById('displayVisitCount').textContent = data.visitCount;
  document.getElementById('displaySessionId').textContent = data.sessionId;
}

// Login function
async function login(event) {
  event.preventDefault();
  
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  
  // Hide error message
  errorMessage.style.display = 'none';
  
  try {
    const response = await fetch('/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    });
    
    const data = await response.json();
    
    if (data.success) {
      // Clear form
      document.getElementById('username').value = '';
      document.getElementById('password').value = '';
      // Refresh session status
      await checkSession();
    } else {
      // Show error message
      errorMessage.textContent = data.error || 'Login failed';
      errorMessage.style.display = 'block';
    }
  } catch (error) {
    console.error('Error during login:', error);
    errorMessage.textContent = 'An error occurred during login';
    errorMessage.style.display = 'block';
  }
}

// Logout function
async function logout() {
  try {
    const response = await fetch('/logout', { method: 'POST' });
    const data = await response.json();
    
    if (data.success) {
      // Refresh session status
      await checkSession();
    }
  } catch (error) {
    console.error('Error during logout:', error);
    alert('Failed to logout');
  }
}

// Check session status on page load
checkSession();

// Auto-refresh session info every 5 seconds if logged in
setInterval(() => {
  if (sessionInfo.style.display === 'block') {
    checkSession();
  }
}, 5000);
