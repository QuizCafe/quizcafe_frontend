import { Outlet } from "react-router-dom";
import { useAuthSession } from "@/hooks/user/useAuthSession";
import { useLogout } from "./hooks/user/useLogout";

export default function App() {
  const { booting } = useAuthSession();
  const { onLogout } = useLogout();

  if (booting) {
    return <div className="grid min-h-screen place-items-center opacity-70">loading…</div>;
  }

  return <Outlet context={{ onLogout }} />;
}
