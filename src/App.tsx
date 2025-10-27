import { useEffect, useState } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "@/features/user/store";
import { getMe, postLogout } from "@/features/user/api";

export default function App() {
  const { user, setUser, clear } = useAuthStore();
  const [booting, setBooting] = useState(true);
  const nav = useNavigate();
  const location = useLocation(); // ✅ 현재 경로 확인용

  useEffect(() => {
    (async () => {
      try {
        const res = await getMe();
        if (res?.user) setUser(res.user);
      } catch {
        /* 세션 없음 */
      } finally {
        setBooting(false);
      }
    })();
  }, [setUser]);

  const onLogout = async () => {
    try {
      await postLogout();
    } catch {
      /* 실패해도 무시 */
    } finally {
      clear();
      nav("/login", { replace: true });
    }
  };

  if (booting) {
    return (
      <div className="min-h-screen grid place-items-center">
        <span className="opacity-70">loading…</span>
      </div>
    );
  }

  // ✅ 로그인 페이지에서는 Header 숨기기
  const hideHeader = location.pathname === "/login";

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {!hideHeader && (
        <header className="border-b bg-white">
          <div className="max-w-5xl mx-auto flex items-center justify-between p-3 gap-4">
            <NavLink to={user ? "/quizzes" : "/login"} className="font-bold text-lg">
              QuizLand
            </NavLink>
            <nav className="flex items-center gap-3">
              <NavLink to="/quizzes" className="hover:underline">Quizzes</NavLink>
              <NavLink to="/rank" className="hover:underline">Rank</NavLink>
              <NavLink to="/casino" className="hover:underline">Casino</NavLink>
            </nav>
            <div className="flex items-center gap-3">
              {user ? (
                <>
                  {user.picture && (
                    <img src={user.picture} alt={user.name} className="w-8 h-8 rounded-full" />
                  )}
                  <span className="text-sm">{user.name}</span>
                  <button onClick={onLogout} className="px-3 py-1 rounded-md border hover:bg-gray-50">
                    로그아웃
                  </button>
                </>
              ) : (
                <NavLink to="/login" className="px-3 py-1 rounded-md border hover:bg-gray-50">
                  로그인
                </NavLink>
              )}
            </div>
          </div>
        </header>
      )}

      <main className="flex-1">
        <div className="max-w-5xl mx-auto p-4">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
