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
      } catch { }
      finally { setBooting(false); }
    })();
  }, [setUser]);

  const onLogout = async () => {
    try { await postLogout(); } finally {
      clear();
      nav("/login", { replace: true });
    }
  };

  if (booting) {
    return <div className="grid min-h-screen place-items-center opacity-70">loading…</div>;
  }

  return <Outlet context={{ onLogout }} />;
}
