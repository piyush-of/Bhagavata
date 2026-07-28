// Single fetch wrapper: base URL from env, auth header injection, JSON
// parsing, error normalization, and one automatic refresh-and-retry on a
// 401 — replaces the old pattern of `fetch('http://localhost:5000/...')`
// scattered across every page.

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

let accessToken = null;
let onUnauthorized = null;

export function setAccessToken(token) {
  accessToken = token;
}

export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function parseJson(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function rawRequest(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include', // send the httpOnly refresh cookie
  });

  const data = await parseJson(res);

  if (!res.ok) {
    const err = data?.error || {};
    throw new ApiError(res.status, err.code || 'UNKNOWN', err.message || res.statusText, err.details);
  }

  return data;
}

async function tryRefresh() {
  try {
    const data = await rawRequest('/auth/refresh', { method: 'POST' });
    setAccessToken(data.token);
    return true;
  } catch {
    return false;
  }
}

// Public request function: retries exactly once after a silent refresh if
// the first attempt fails with 401 (expired access token).
export async function request(path, options = {}) {
  try {
    return await rawRequest(path, options);
  } catch (err) {
    if (err.status === 401 && path !== '/auth/refresh' && path !== '/auth/login') {
      const refreshed = await tryRefresh();
      if (refreshed) {
        return await rawRequest(path, options);
      }
      if (onUnauthorized) onUnauthorized();
    }
    throw err;
  }
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body: body !== undefined ? JSON.stringify(body) : undefined }),
  patch: (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: 'DELETE' }),
};

export { ApiError };
