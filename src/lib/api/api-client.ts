import axios, { AxiosError } from "axios";

export type AuthFailure = { code: string; message: string; fields: Record<string, string>; retryAfter?: number };

export const api = axios.create({ withCredentials: true });

const csrf = () => document.cookie.split("; ").find((c) => c.startsWith("argus_csrf="))?.split("=")[1] ?? "";

api.interceptors.request.use((cfg) => {
  if (cfg.method && cfg.method.toLowerCase() !== "get") cfg.headers.set("x-csrf-token", csrf());
  return cfg;
});

let refreshing: Promise<void> | null = null; // many failed calls share one refresh
const refresh = () => (refreshing ??= api.post("/api/auth/token/refresh").then(() => undefined).finally(() => (refreshing = null)));

api.interceptors.response.use(undefined, async (err: AxiosError) => {
  const cfg = err.config as (typeof err.config & { _retried?: boolean }) | undefined;
  const isAuthCall = cfg?.url?.startsWith("/api/auth/");
  if (err.response?.status === 401 && cfg && !cfg._retried && !isAuthCall) {
    cfg._retried = true;
    try {
      await refresh();
      return api(cfg);
    } catch {
      window.location.assign("/auth/login");
    }
  }
  throw err;
});

export async function post<T>(url: string, body?: unknown): Promise<T> {
  return (await api.post(url, body)).data.data as T;
}
export async function get<T>(url: string): Promise<T> {
  return (await api.get(url)).data.data as T;
}
export async function patch<T>(url: string, body?: unknown): Promise<T> {
  return (await api.patch(url, body)).data.data as T;
}
export async function del<T>(url: string): Promise<T> {
  return (await api.delete(url)).data.data as T;
}
export function toFailure(e: unknown): AuthFailure {
  if (axios.isAxiosError(e) && e.response) {
    const d = e.response.data;
    const err = d?.error;
    if (err && typeof err === "object" && err.message) {
      return { code: err.code, message: err.message, fields: err.fields ?? {}, retryAfter: err.retryAfter };
    }
    if (typeof err === "string") return { code: "LEGACY", message: err, fields: {} }; // an old route answered
    return { code: "HTTP_" + e.response.status, message: `Request failed (${e.response.status}).`, fields: {} };
  }
  return { code: "NETWORK", message: "Could not reach ARGUS. Check your connection and try again.", fields: {} };
}