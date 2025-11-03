import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { tokenStorage } from "./lib/storage";
import { useAuthStore } from "@/features/user/store";
import { getMe, postLogout } from "@/features/user/api";
import { setOnUnauthorized } from "./lib/api";

export default function App() {
  const { setUser, clear } = useAuthStore();
  const [booting, setBooting] = useState(true);
  const nav = useNavigate();

  useEffect(() => {
    setOnUnauthorized(() => {
      setUser(null);
      tokenStorage.clear();
      nav("/login");
    });
    
    (async () => {
      try {
        const res = await getMe();
        if (res.success && res.data.user) {
          setUser(res.data.user);
        }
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
