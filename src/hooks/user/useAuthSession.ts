import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMe } from "@/features/user/api";
import { useAuthStore } from "@/features/user/store";
import { tokenStorage } from "@/lib/storage";
import { setOnUnauthorized } from "@/lib/api";

export function useAuthSession() {
  const { setUser, logout } = useAuthStore();
  const [booting, setBooting] = useState(true);
  const nav = useNavigate();

  useEffect(() => {
    let off: (() => void) | null = null;

    (async () => {
      try {
        const accessToken = tokenStorage.getAccessToken?.();
        if (!accessToken) return; // 토큰 없으면 로그인 상태 아님

        const res = await getMe();
        if (res.success && res.data) {
          setUser(res.data);
          console.log("[AutoLogin] restored:", res.data);
        }
      } catch (e) {
        console.warn("[AutoLogin] failed:", e);
      } finally {
        off = setOnUnauthorized(() => {
          logout();
          tokenStorage.clear();
          nav("/login", { replace: true });
        })
        setBooting(false);
      }
    })();

    return () => off?.();
  }, [setUser, logout, nav,]);

  const onLogout = async () => {
    logout();
    tokenStorage.clear();
    nav("/login", { replace: true });
  };

  return { booting, onLogout };
}
