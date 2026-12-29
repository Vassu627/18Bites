const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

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
  return `Request failed (${status})`;
}

export function apiUnreachableMessage(): string {
  return `Cannot reach the API at ${API_URL}. In another terminal run: docker compose up -d && npm run dev:api`;
}

export async function api<T>(
  path: string,
  options: RequestInit = {}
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
  if (!res.ok) {
    throw new Error(formatApiError(data, res.status));
  }
  return data as T;
}

export function formatINR(paise: number): string {
  return `₹${(paise / 100).toFixed(0)}`;
}