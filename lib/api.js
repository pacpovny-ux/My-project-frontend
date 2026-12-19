// Small API client: keeps the access token in memory and relies on the httpOnly
// refresh cookie to restore sessions. All requests send cookies (credentials: "include").
const configured = process.env.NEXT_PUBLIC_API_URL || "";
// A deployed (production) build must never call localhost; it uses the same-origin /api proxy.
const useProxy = process.env.NODE_ENV === "production" && (!configured || /localhost|127\.0\.0\.1/.test(configured));
const BASE = (useProxy ? "/api" : configured || "http://localhost:5000/api").replace(/\/+$/, "");

let accessToken = null;
let refreshing = null;

export class ApiError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const hasSession = () => !!accessToken;
export const clearSession = () => { accessToken = null; };

async function raw(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Check that the backend is running.");
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, data?.errors?.[0]?.message || data?.message || "Request failed", data?.code);
  }
  return data;
}

// Single-flight: React strict mode and parallel requests share one refresh call.
// This matters because each refresh token can only be used once.
export function refreshSession() {
  if (!refreshing) {
    refreshing = raw("/auth/refresh", { method: "POST", auth: false })
      .then((d) => {
        accessToken = d.accessToken;
        return d;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

export async function request(path, opts = {}) {
  try {
    return await raw(path, opts);
  } catch (err) {
    if (err.status === 401 && err.code === "TOKEN_EXPIRED" && opts.auth !== false) {
      await refreshSession();
      return raw(path, opts);
    }
    throw err;
  }
}

const startSession = (d) => {
  accessToken = d.accessToken;
  return d;
};

export const api = {
  login: async (email, password) => startSession(await raw("/auth/login", { method: "POST", body: { email, password }, auth: false })),
  register: async (name, email, password) => startSession(await raw("/auth/register", { method: "POST", body: { name, email, password }, auth: false })),
  google: async (credential) => startSession(await raw("/auth/google", { method: "POST", body: { idToken: credential }, auth: false })),
  logout: async () => {
    try {
      await raw("/auth/logout", { method: "POST", auth: false });
    } finally {
      accessToken = null;
    }
  },
  updateProfile: (body) => request("/auth/profile", { method: "PATCH", body }),
  forgotPassword: (email) => raw("/auth/forgot-password", { method: "POST", body: { email }, auth: false }),
};
