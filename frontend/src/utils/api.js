const BASE_URL = '/api';

// ── Helper ─────────────────────────────────────────────────────
// Every fetch call goes through this
// If the response is an error it throws it so we can catch it
async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}


// ── USERS ──────────────────────────────────────────────────────

// Create a new user (called on Landing page)
export async function createUser(name, email = '') {
  const res = await fetch(`${BASE_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      name, 
      email: email || undefined 
    }),
  });
  return handleResponse(res);
}

// Get a user by their ID
export async function getUser(userId) {
  const res = await fetch(`${BASE_URL}/users/${userId}`);
  return handleResponse(res);
}


// ── SCANS ──────────────────────────────────────────────────────

// Upload a photo and run AI analysis (called on Dashboard page)
export async function analyzeSkin(userId, imageFile) {
  // FormData is used to send a file
  const formData = new FormData();
  formData.append('user_id', userId);
  formData.append('image', imageFile);

  const res = await fetch(`${BASE_URL}/scans`, {
    method: 'POST',
    body: formData,
    // Note: do NOT set Content-Type header when sending FormData
    // The browser sets it automatically with the correct boundary
  });
  return handleResponse(res);
}

// Get one scan by its ID (called on ScanResult page)
export async function getScan(scanId) {
  const res = await fetch(`${BASE_URL}/scans/${scanId}`);
  return handleResponse(res);
}

// Get all scans for a user (called on History page)
export async function getUserScans(userId) {
  const res = await fetch(`${BASE_URL}/users/${userId}/scans`);
  return handleResponse(res);
}

// Get skin score trend data (called on History page)
export async function getUserTrend(userId) {
  const res = await fetch(`${BASE_URL}/users/${userId}/trend`);
  return handleResponse(res);
}