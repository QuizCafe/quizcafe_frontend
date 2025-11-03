import { api } from "@/lib/api"
import type { ApiResponse } from "@/types/api";

export type GoogleLoginReq = { idToken : string };
export type GoogleLoginData = { accessToken: string; refreshToken: string };

export type MeData = { id: string; name: string; email: string; provider: string; role: string; picture?: string };

export type GoogleLoginResp = ApiResponse<GoogleLoginData>;
export type MeResp = ApiResponse<MeData>;

export type LogoutResp = ApiResponse<string>;

export function postGoogleLogin(body: GoogleLoginReq) {
  return api<GoogleLoginResp>("/login/google", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function getMe() {
  return api<MeResp>("/me", { method: "GET" });
}

export function postLogout(body: GoogleLoginData) {
  return api<LogoutResp>("/logout", { 
    method: "POST",
    body: JSON.stringify(body) });
}