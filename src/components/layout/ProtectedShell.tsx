import { Outlet, useOutletContext } from "react-router-dom";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";

type Ctx = { onLogout?: () => void };

export default function ProtectedShell() {
  const ctx = useOutletContext<Ctx | undefined>();
  const onLogout = ctx?.onLogout;

  return (
    <div className="min-h-screen w-full bg-gray-50 flex flex-col">
      {/* 상단바 전체 폭 */}
      <Header onLogout={onLogout} />

      {/* 본문 영역: 왼쪽바 + 메인 */}
      <div className="flex flex-1">
        {/* 왼쪽바: 화면 왼쪽에 딱 붙게 */}
        <Sidebar />

        {/* 메인 콘텐츠 */}
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
