// Where the admin API lives. VITE_API_BASE is baked in at build time; the empty
// default means "same origin" so the Vite dev proxy (see vite.config.ts) and a
// same-domain prod deploy both work. Every request is sent with
// credentials: "include" — the access + refresh tokens live in httpOnly cookies
// and are never read or written by JavaScript.
export const API_BASE = import.meta.env.VITE_API_BASE ?? "";

import type { AdminUser, AdminUserCreate } from "../types/adminUser";

// Error the request layer throws: carries the HTTP status (0 = unreachable).
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type UnauthorizedHandler = () => void;

let onUnauthorized: UnauthorizedHandler | null = null;

// The provider registers the logout handler here so a 401 self-heals by
// signing the admin out instead of hanging on a failed request.
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  onUnauthorized = handler;
}

// Coalesce concurrent refreshes so ten parallel 401s trigger one POST /refresh.
let refreshPromise: Promise<boolean> | null = null;

export function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE}/admin/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

// Ends the session server-side (clears the httpOnly cookies).
export async function logoutSession(): Promise<void> {
  try {
    await fetch(`${API_BASE}/admin/logout`, {
      method: "POST",
      credentials: "include",
    });
  } catch {
    // Ignore — the local authed state is cleared regardless.
  }
}

// Fetch wrapper that attaches cookies and retries once after refreshing the
// access token. Returns the raw Response so callers (e.g. uploads) can opt in.
export async function authFetch(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  const send = () =>
    fetch(`${API_BASE}/admin${path}`, {
      ...options,
      credentials: "include",
    });

  let res = await send();

  if (res.status === 401) {
    const refreshed = await refreshSession();
    if (refreshed) res = await send();
  }

  return res;
}

// Proves the session from the cookies and returns the current admin, or null.
// Used on boot because an httpOnly cookie cannot be inspected from JavaScript.
export async function fetchMe(): Promise<AdminUser | null> {
  const res = await authFetch("/me");
  if (!res.ok) return null;

  const payload = await res.json().catch(() => null);
  return (payload?.data as AdminUser) ?? null;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const body = options.body;
  const isForm = body instanceof FormData;

  let res: Response;

  try {
    res = await authFetch(path, {
      ...options,
      headers: {
        ...(isForm ? {} : { "Content-Type": "application/json" }),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(
      `Cannot reach the server at ${API_BASE || "this origin"}. Is the backend running?`,
      0
    );
  }

  if (res.status === 401) {
    onUnauthorized?.();
    throw new ApiError("Your session expired. Please log in again.", 401);
  }

  const payload = await res.json().catch(() => null);

  if (!res.ok || !payload?.status) {
    const message =
      payload?.errors && typeof payload.errors === "object"
        ? Object.values(payload.errors as Record<string, string>).join(" ")
        : payload?.message || `Request failed (${res.status})`;
    throw new ApiError(message, res.status);
  }

  return payload.data as T;
}

export function toResourceForm(
  data: object,
  imageFile?: File | null
): FormData {
  const form = new FormData();

  for (const [key, value] of Object.entries(data)) {
    if (key === "imageFile" || value === undefined || value === null) continue;
    form.append(key, typeof value === "object" ? JSON.stringify(value) : String(value));
  }

  if (imageFile) form.append("image", imageFile);
  return form;
}

// CRUD verbs for the /admin resources. Awaiting DELETE returns undefined by
// design — the backend answers status without a data payload.
export const api = {
  getAll: <T>(resource: string) => request<T[]>(`/${resource}`),
  create: <T>(resource: string, body: unknown) =>
    request<T>(`/${resource}`, { method: "POST", body: JSON.stringify(body) }),
  update: <T>(resource: string, id: string, body: unknown) =>
    request<T>(`/${resource}/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  createForm: <T>(resource: string, form: FormData) =>
    request<T>(`/${resource}`, { method: "POST", body: form }),
  updateForm: <T>(resource: string, id: string, form: FormData) =>
    request<T>(`/${resource}/${id}`, { method: "PUT", body: form }),
  remove: (resource: string, id: string) =>
    request<void>(`/${resource}/${id}`, { method: "DELETE" }),
  getSettings: <T>() => request<T>("/settings"),
  saveSettings: <T>(body: unknown) =>
    request<T>("/settings", { method: "PUT", body: JSON.stringify(body) }),
};

// Admin/staff account endpoints (GET list, POST create, DELETE :id).
export const usersApi = {
  list: () => api.getAll<AdminUser>("users"),
  create: (data: AdminUserCreate) => api.create<AdminUser>("users", data),
  remove: (id: string) => api.remove("users", id),
};

// Manual newsletter: sends every queued product/gallery item to the Resend
// broadcast segment. `sent: false` with reason "empty" means nothing was queued,
// "cooldown" means a newsletter already went out in the last 24h
// (`nextAllowedAt` is when another becomes possible).
export type NewsletterSendResult = {
  sent: boolean;
  count?: number;
  reason?: string;
  id?: string;
  nextAllowedAt?: string;
};

export const newsletterApi = {
  send: () =>
    request<NewsletterSendResult>("/newsletter/send", { method: "POST" }),
};
