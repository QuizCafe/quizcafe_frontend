import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Settings, ChevronDown, LogOut } from "lucide-react";
import { useAuthStore } from "@/features/user/store";

export type HeaderProps = {
  onLogout?: () => void;
};

export default function Header({ onLogout }: HeaderProps) {
  const { user } = useAuthStore();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 h-16 w-full border-b border-gray-200 bg-white/80 backdrop-blur-sm">
      <div className="mx-auto flex h-full items-center justify-between px-4 relative">
        {/* 로고 */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/quizzes')}>
          <img src="/logo.svg" alt="QuizLand" className="h-20 w-auto" />
        </div>

        {/* 우측 영역 */}
        <div className="flex items-center gap-4">

          {/* 사용자 프로필 */}
          <div className="relative">
            <button
              onClick={() => setOpen((v) => !v)}
              className="flex items-center gap-2 rounded-lg border border-gray-300 px-2 py-1.5 hover:bg-gray-50"
            >
              <img
                src={user?.picture || "/default-avatar.png"}
                alt="user"
                className="h-8 w-8 rounded-full object-cover"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const t = e.currentTarget;
                  if (t.src !== "/default-avatar.png") t.src = "/default-avatar.png";
                }}
              />
              <span className="text-sm font-medium text-gray-700">
                {user?.name || "Guest"}
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${open ? "rotate-180" : "rotate-0"
                  }`}
              />
            </button>

            {/* 드롭다운 모달 */}
            {open && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl border border-gray-300 bg-white shadow-lg">
                {/* 상단 사용자 정보 */}
                <div className="flex items-center gap-3 p-4 border-b border-gray-300">
                  <img
                    src={user?.picture || "/default-avatar.png"}
                    alt="user"
                    className="h-10 w-10 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const t = e.currentTarget;
                      if (t.src !== "/default-avatar.png") t.src = "/default-avatar.png";
                    }}
                  />
                  <div className="flex flex-col">
                    <span className="font-medium text-gray-900">{user?.name || "사용자"}</span>
                    <span className="text-sm text-gray-500">{user?.email || "user@example.com"}</span>
                  </div>
                </div>

                {/* 로그아웃 버튼 */}
                <button
                  onClick={onLogout}
                  className="flex items-center gap-2 w-full px-4 py-3 text-sm text-red-500 hover:bg-gray-50"
                >
                  <LogOut className="h-4 w-4 text-red-500" />
                  로그아웃
                </button>
              </div>
            )}

          </div>
          <button aria-label="알림">
            <Bell className="h-5 w-5 text-gray-600 hover:text-violet-600" />
          </button>
          <button aria-label="설정">
            <Settings className="h-5 w-5 text-gray-600 hover:text-violet-600" />
          </button>
        </div>
      </div>
    </header>
  );
}
