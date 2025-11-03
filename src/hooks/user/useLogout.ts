import { postLogout } from "@/features/user/api";
import { tokenStorage } from "@/lib/storage";
import { useAuthStore } from "@/features/user/store";
import { useNavigate } from "react-router-dom";

export function useLogout() {
  const logout = useAuthStore((s) => s.logout);
  const nav = useNavigate();

  const onLogout = async () => {
    const accessToken = tokenStorage.getAccessToken?.();
    const refreshToken = tokenStorage.getRefreshToken?.();

    try {
      // ✅ 서버 로그아웃 호출 (body에 토큰 포함)
      if (accessToken && refreshToken) {
        await postLogout({ accessToken, refreshToken });
      }
    } catch (e) {
      console.warn("Logout API failed, continuing local clear:", e);
    } finally {
      // ✅ 클라이언트 상태 정리
      tokenStorage.clear?.();
      logout();
      nav("/login", { replace: true });
    }
  };

  return { onLogout };
}
