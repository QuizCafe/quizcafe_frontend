// src/lib/api.ts
import { tokenStorage } from "./storage";

const BASE_URL = import.meta.env.VITE_API_BASE_URL; // 예: "/api" or "https://.../api"

let isRefreshing = false;
let waiters: Array<(ok: boolean) => void> = [];

export let onUnauthorized: (() => void) | null = null;
export const setOnUnauthorized = (fn: () => void) => (onUnauthorized = fn);

function flushWaiters(ok: boolean) {
  waiters.forEach((w) => w(ok));
  waiters = [];
}

async function reissueAccessToken(): Promise<boolean> {
  if (isRefreshing) return new Promise((resolve) => waiters.push(resolve));
  isRefreshing = true;

  let result = false;

  try {
    const accessToken = tokenStorage.getAccessToken();
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken || !accessToken) throw new Error("토큰이 없습니다.");

    const res = await fetch(`${BASE_URL}/reissue`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken, refreshToken }),
    });

    if (!res.ok) throw new Error(`Reissue failed: ${res.status}`);

    const data = await res.json() as {
      accessToken?: string;
      refreshToken?: string;
    }

    if (!data.accessToken) {
      throw new Error("accessToken이 안 옴");
    }

    tokenStorage.setTokens(data.accessToken, data.refreshToken ?? refreshToken);
    result = true
    return true;
  } catch (e) {
    console.error("[reissueAccessToken] error:", e);
    tokenStorage.clear();
    onUnauthorized?.();
    return false;
  } finally {
    isRefreshing = false;
    flushWaiters(result);
  }
}


export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const doFetch = async () => {
    const access = tokenStorage.getAccessToken();
    const res =  fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
        ...(access ? { Authorization: `Bearer ${access}` } : {}),
      },
      // 쿠키 세션을 병행하지 않으면 제거 가능
      // credentials: options.credentials ?? "include",
    });
    return res;
  };

  // 1차 요청
  let res = await doFetch();

  // accessToken 만료(401 등) → /reissue → 1회 재시도
  if (res.status === 401) {
    const ok = await reissueAccessToken();
    if (!ok) throw new Error("Unauthorized");

    res = await doFetch();
  }

  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`API Error ${res.status}: ${txt}`);
  }

  const text = await res.text().catch(() => "");
  return (text ? JSON.parse(text) : null) as T;
}
