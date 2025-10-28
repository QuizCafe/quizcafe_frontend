import { api } from "@/lib/api"

export type GoogleLoginReq = { idToken : string };
export type GoogleLoginResp = { user: { id: string; name: string; email: string; picture?: string;} };

export type MeResp = { user: { id: string; name: string; email: string; picture?: string } | null };

export function getMe() {
  return api<MeResp>("/auth/me", { method: "GET" });
}
export function postLogout() {
  return api("/auth/logout", { method: "POST" });
}

export function postGoogleLogin(body: GoogleLoginReq) {
    return api<GoogleLoginResp>("/auth/google", {
        method: "POST",
        body: JSON.stringify(body),
    })
}