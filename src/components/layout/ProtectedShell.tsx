import { Outlet, useOutletContext } from "react-router-dom";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";

type Ctx = { onLogout?: () => void };

export default function ProtectedShell() {
  const ctx = useOutletContext<Ctx | undefined>();
  const onLogout = ctx?.onLogout;

  return (
    <div className="min-h-screen w-full bg-gray-50 flex flex-col">
      <Header onLogout={onLogout} />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}