async function checkSession() {
  try {
    const response = await fetch('/session/status');
    const data = await response.json();
    const statusDiv = document.getElementById('sessionStatus');
    
    if (data.active) {
      statusDiv.className = 'session-status active';
      statusDiv.innerHTML = `
        <strong>Session Active</strong><br>
        <div class="session-id">Session ID: ${data.sessionId}</div>
        <div style="font-size: 14px; margin-top: 5px;">Created: ${new Date(data.createdAt).toLocaleString()}</div>
      `;
    } else {
      statusDiv.className = 'session-status inactive';
      statusDiv.innerHTML = '<strong>No active session.</strong>';
    }
  } catch (error) {
    console.error('Error checking session:', error);
  }
}

async function startSession() {
  try {
    const response = await fetch('/session/start', { method: 'POST' });
    const data = await response.json();
    console.log('Session started:', data);
    await checkSession();
  } catch (error) {
    console.error('Error starting session:', error);
    alert('Failed to start session');
  }
}

async function closeSession() {
  try {
    const response = await fetch('/session/destroy', { method: 'POST' });
    const data = await response.json();
    console.log('Session closed:', data);
    await checkSession();
  } catch (error) {
    console.error('Error closing session:', error);
    alert('Failed to close session');
  }
}

// Check session status on page load
checkSession();
