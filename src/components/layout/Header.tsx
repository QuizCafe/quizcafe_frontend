import { Bell, Settings } from "lucide-react";

export type HeaderProps = { onLogout?: () => void };

export default function Header({ onLogout }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-16 w-full border-b border-gray-200 bg-white/80 backdrop-blur-sm">
      <div className="mx-auto flex h-full items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="QuizLand" className="h-20 w-auto" />
        </div>

        <div className="flex items-center gap-4">
          <button aria-label="알림">
            <Bell className="h-5 w-5 text-gray-600 hover:text-violet-600" />
          </button>
          <button aria-label="설정">
            <Settings className="h-5 w-5 text-gray-600 hover:text-violet-600" />
          </button>
          <button
            onClick={onLogout}
            className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50"
          >
            로그아웃
          </button>
        </div>
      </div>
    </header>
  );
}
