import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/features/user/store";
import { getMe, postLogout } from "@/features/user/api";

export default function App() {
  const { setUser, clear } = useAuthStore();
  const [booting, setBooting] = useState(true);
  const nav = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const res = await getMe();
        if (res?.user) setUser(res.user);
      } catch {/* 세션 없음 */}
      finally { setBooting(false); }
    })();
  }, [setUser]);

  // 필요하면 로그아웃 핸들러를 props로 내려서 ProtectedShell에서 사용
  const onLogout = async () => {
    try { await postLogout(); } finally {
      clear();
      nav("/login", { replace: true });
    }
  };

  if (booting) {
    return <div className="grid min-h-screen place-items-center opacity-70">loading…</div>;
  }

  // 헤더/사이드바 없음! 레이아웃은 ProtectedShell이 담당
  return <Outlet context={{ onLogout }} />;
}
