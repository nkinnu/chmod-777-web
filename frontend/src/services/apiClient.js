const API_BASE = (import.meta.env.VITE_API_URL || '/api/v1').replace(
  /\/+$/,
  ''
);
const AUTH_STORAGE_KEY = 'moveit_auth_v1';

/**
 * Reads stored JWT token and user info from localStorage/sessionStorage.
 *
 * @returns {{token: string, user: Object | null} | null} Stored auth session or null.
 */
export function getStoredAuth() {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.token) {
        return parsed;
      }
    }
    const sessionToken = window.sessionStorage.getItem('token');
    if (sessionToken) {
      return {token: sessionToken, user: null};
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Persists JWT token and user info to both localStorage and sessionStorage
 * so customer, admin, and frontdesk views share one unified session.
 *
 * @param {{token: string, user: Object}} session - Auth session payload.
 */
export function setStoredAuth(session) {
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    if (session?.token) {
      window.sessionStorage.setItem('token', session.token);
    }
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

/**
 * Clears stored auth session on logout or expired token.
 */
export function clearStoredAuth() {
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.sessionStorage.removeItem('token');
  } catch {
    // Ignore storage errors.
  }
}

/**
 * Maps a backend user role to its default landing route.
 *
 * @param {string} role - User role ('admin' | 'frontdesk' | 'ohjaaja' | 'customer').
 * @returns {string} Route path.
 */
export function getRouteForRole(role) {
  switch (role) {
    case 'admin':
      return '/admin';
    case 'frontdesk':
      return '/frontdesk';
    case 'ohjaaja':
    case 'instructor':
      return '/ohjaaja';
    default:
      return '/asiakas';
  }
}

/**
 * Sends a same-origin JSON request to /api/v1 and normalizes online/offline detection.
 *
 * @param {string} path - API path starting with '/' (e.g. '/locations').
 * @param {Object} [options] - Request options.
 * @param {string} [options.method='GET'] - HTTP method.
 * @param {Object} [options.body] - JSON request payload.
 * @param {AbortSignal} [options.signal] - Optional abort signal.
 * @param {boolean} [options.auth=true] - Attach Bearer JWT when present.
 * @returns {Promise<{online: boolean, ok: boolean, status: number, data: any, error: Object | null}>} Normalized result.
 */
export async function apiRequest(
  path,
  {method = 'GET', body, signal, auth = true} = {}
) {
  const headers = {Accept: 'application/json'};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const session = getStoredAuth();
    if (session?.token) {
      headers.Authorization = `Bearer ${session.token}`;
    }
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });

    if (response.status === 204) {
      return {online: true, ok: true, status: 204, data: null, error: null};
    }

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('application/json')) {
      return {online: false, ok: false, status: response.status, data: null, error: null};
    }

    const payload = await response.json();

    if (response.status === 401 && payload?.error?.code === 'TOKEN_EXPIRED') {
      clearStoredAuth();
    }

    if (response.ok && payload?.success !== false) {
      return {
        online: true,
        ok: true,
        status: response.status,
        data: payload?.data ?? payload,
        error: null,
      };
    }

    return {
      online: true,
      ok: false,
      status: response.status,
      data: null,
      error: payload?.error || {code: 'API_ERROR', message: 'Pyyntö epäonnistui'},
    };
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    return {online: false, ok: false, status: 0, data: null, error: null};
  }
}

/**
 * Authenticates a user against POST /api/v1/auth/login.
 *
 * @param {string} email - User email.
 * @param {string} password - User password.
 * @returns {Promise<{online: boolean, ok: boolean, user?: Object, token?: string, error?: Object}>} Login result.
 */
export async function loginRequest(email, password) {
  const res = await apiRequest('/auth/login', {
    method: 'POST',
    body: {email, password},
    auth: false,
  });

  if (res.ok && res.data?.token && res.data?.user) {
    setStoredAuth({token: res.data.token, user: res.data.user});
    return {
      online: true,
      ok: true,
      token: res.data.token,
      user: res.data.user,
    };
  }

  return res;
}

/**
 * Registers a new customer account against POST /api/v1/auth/register.
 *
 * @param {string} name - Full name.
 * @param {string} email - User email.
 * @param {string} password - User password (min 8 chars).
 * @returns {Promise<{online: boolean, ok: boolean, user?: Object, token?: string, error?: Object}>} Registration result.
 */
export async function registerRequest(name, email, password) {
  const res = await apiRequest('/auth/register', {
    method: 'POST',
    body: {name, email, password},
    auth: false,
  });

  if (res.ok && res.data?.token && res.data?.user) {
    setStoredAuth({token: res.data.token, user: res.data.user});
    return {
      online: true,
      ok: true,
      token: res.data.token,
      user: res.data.user,
    };
  }

  return res;
}

/**
 * Fetches the authenticated user's profile from GET /api/v1/auth/me.
 *
 * @returns {Promise<{online: boolean, ok: boolean, data: Object | null}>} Current user response.
 */
export function fetchMe() {
  return apiRequest('/auth/me');
}
