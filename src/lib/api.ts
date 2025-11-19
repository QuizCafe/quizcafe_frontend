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
      headers: {
        "Content-Type": "application/json",
        "X-QL-Client-Token": "aB3verg6aaMqLc7l"
      },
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

interface ApiOptions extends RequestInit {
  timeout?: number; // 타임아웃 시간 (ms)
}

export async function api<T = any>(path: string, options: ApiOptions = {}): Promise<T> {
  const { timeout, ...fetchOptions } = options;

  const doFetch = async () => {
    const access = tokenStorage.getAccessToken();
    const isFormData = fetchOptions.body instanceof FormData;

    // 기존 헤더 복원 + 필요한 헤더만 추가
    const headers = new Headers(fetchOptions.headers || {});
    // FormData가 아니면 JSON 기본 헤더를 추가
    if (!isFormData && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (access && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${access}`);
    }
    // X-QL-Client-Token 헤더 추가 (Google 로그인 제외)
    if (!headers.has("X-QL-Client-Token") && !path.includes("/login")) {
      headers.set("X-QL-Client-Token", "aB3verg6aaMqLc7l");
    }

    const controller = new AbortController();
    const timeoutId = timeout
      ? setTimeout(() => controller.abort(), timeout)
      : undefined;

    try {
      return await fetch(`${BASE_URL}${path}`, {
        ...fetchOptions,
        headers,
        signal: controller.signal,
        // 쿠키 세션에 의존한다면 주석 해제
        // credentials: fetchOptions.credentials ?? "include",
      });
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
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
