const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const AUTH_PATHS_NO_REFRESH = [
  "/auth/refresh",
  "/auth/google",
  "/auth/demo",
  "/auth/otp/request",
  "/auth/otp/verify",
  "/auth/kitchen/login",
];

export function getApiUrl(): string {
  return API_URL;
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
}

export function setToken(token: string) {
  localStorage.setItem("accessToken", token);
}

export function clearToken() {
  localStorage.removeItem("accessToken");
}

function formatApiError(data: unknown, status: number): string {
  if (data && typeof data === "object" && "error" in data) {
    const err = (data as { error: unknown }).error;
    if (typeof err === "string") return err;
    if (err && typeof err === "object") {
      const flat = err as { formErrors?: string[]; fieldErrors?: Record<string, string[]> };
      const field = flat.fieldErrors
        ? Object.entries(flat.fieldErrors)
            .map(([k, v]) => `${k}: ${v?.join(", ")}`)
            .join("; ")
        : "";
      const form = flat.formErrors?.join("; ") || "";
      const combined = [form, field].filter(Boolean).join(" ");
      if (combined) return combined;
    }
  }
  if (status === 401) {
    return "Session expired — please sign in again";
  }
  return `Request failed (${status})`;
}

export function apiUnreachableMessage(): string {
  return `Cannot reach the API at ${API_URL}. In another terminal run: docker compose up -d && npm run dev:api`;
}

let refreshInFlight: Promise<string | null> | null = null;

/** Uses httpOnly refresh cookie; returns new access token or null */
export async function refreshAccessToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      const data = (await res.json().catch(() => ({}))) as { accessToken?: string };
      if (!res.ok || !data.accessToken) {
        clearToken();
        return null;
      }
      setToken(data.accessToken);
      return data.accessToken;
    } catch {
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

function shouldRetryWithRefresh(path: string, status: number, alreadyRetried: boolean): boolean {
  if (alreadyRetried || status !== 401) return false;
  return !AUTH_PATHS_NO_REFRESH.some((p) => path === p || path.startsWith(`${p}?`));
}

export async function api<T>(
  path: string,
  options: RequestInit = {},
  alreadyRetried = false
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    throw new Error(apiUnreachableMessage());
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok && shouldRetryWithRefresh(path, res.status, alreadyRetried)) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return api<T>(path, options, true);
    }
  }

  if (!res.ok) {
    throw new Error(formatApiError(data, res.status));
  }
  return data as T;
}

export function formatINR(paise: number): string {
  return `₹${(paise / 100).toFixed(0)}`;
}