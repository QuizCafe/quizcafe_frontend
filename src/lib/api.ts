import { ENV } from "@/lib/env";

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const resp = await fetch(`${ENV.API_BASE_URL}${path}`, {
    credentials: "include", // HttpOnly 세션 쿠키 받기
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });
  if (!resp.ok) throw new Error(await resp.text());
  return resp.json() as Promise<T>;
}