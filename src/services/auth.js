// src/services/authService.js

const BASE_URL = 'http://localhost:5000/api';

const TOKEN_KEY         = 'mc_token';
const REFRESH_TOKEN_KEY = 'mc_refresh_token';
const USER_KEY          = 'mc_user';

// ─── Generic fetch wrapper (exported so other services can reuse it) ──
export async function request(endpoint, options = {}) {
  const storedToken = getStoredToken();

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(storedToken ? { Authorization: `Bearer ${storedToken}` } : {}),
    },
    credentials: 'include',
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (res.status === 401) {
    const refreshed = await attemptRefresh();
    if (refreshed) return request(endpoint, options);
    clearSession();
    window.location.href = '/login';
    return;
  }

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.message || 'Something went wrong. Please try again.');
  }

  return data;
}

// ─── Silent token refresh ─────────────────────────────────────
async function attemptRefresh() {
  const refreshToken = getStoredRefreshToken();
  if (!refreshToken) return false;

  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ refreshToken }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) return false;
    localStorage.setItem(TOKEN_KEY, data.token);
    if (data.refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

// ─── Session helpers ──────────────────────────────────────────
export function saveSession(token, refreshToken, user) {
  if (token)        localStorage.setItem(TOKEN_KEY, token);
  if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  if (user)         localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getStoredToken()        { return localStorage.getItem(TOKEN_KEY); }
export function getStoredRefreshToken() { return localStorage.getItem(REFRESH_TOKEN_KEY); }

export function getStoredUser() {
  try { return JSON.parse(localStorage.getItem(USER_KEY)); }
  catch { return null; }
}

// ─── Auth API calls ───────────────────────────────────────────
export async function login({ email, password }) {
  const data = await request('/auth/login', { method: 'POST', body: { email, password } });
  return { user: data.user, token: data.token, refreshToken: data.refreshToken };
}

export async function verifyInviteToken(token) {
  const data = await request(`/auth/invite/verify?token=${encodeURIComponent(token)}`);
  return { invite: data.invite };
}

export async function signupSsc({ fullName, email, password, sscPosition, sscYear, inviteToken }) {
  const data = await request('/auth/signup/ssc', {
    method: 'POST',
    body: { fullName, email, password, sscPosition, sscYear, inviteToken },
  });
  return { user: data.user, token: data.token, refreshToken: data.refreshToken, message: data.message };
}

export async function signupDepartment({ fullName, email, password, departmentName, departmentCode, inviteToken }) {
  const data = await request('/auth/signup/department', {
    method: 'POST',
    body: { fullName, email, password, departmentName, departmentCode, inviteToken },
  });
  return { user: data.user, token: data.token, refreshToken: data.refreshToken, message: data.message };
}

export async function signupStudent({ fullName, email, password, studentId, course, yearLevel, section }) {
  const data = await request('/auth/signup/student', {
    method: 'POST',
    body: { fullName, email, password, studentId, course, yearLevel, section },
  });
  return { user: data.user, token: data.token, refreshToken: data.refreshToken, message: data.message };
}

export async function forgotPassword({ email }) {
  const data = await request('/auth/forgot-password', { method: 'POST', body: { email } });
  return { message: data.message };
}

export async function logout() {
  await request('/auth/logout', { method: 'POST' });
  clearSession();
}

export async function getMe() {
  const data = await request('/auth/me');
  return { user: data.user };
}

export function getRouteForRole(role) {
  if (role === 'administrator') return '/admin/dashboard';
  if (role === 'ssc' || role === 'department') return '/dashboard';
  if (role === 'student') return '/announcements';
  return '/login';
}
