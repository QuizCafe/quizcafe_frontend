import { NavLink } from "react-router-dom";
import { Square, CirclePlus, Book } from "lucide-react";

export default function Sidebar() {
  return (
    <aside className="sticky top-16 h-[calc(100dvh-4rem)] w-56 border-r border-gray-200 bg-white">
      <nav className="flex flex-col gap-2 px-4 py-4">
        <NavItem to="/quizzes" icon={<Book className="h-5 w-5" />} label="내 퀴즈북" />
        <NavItem to="/create_quizbook" icon={<CirclePlus className="h-5 w-5" />} label="퀴즈북 제작" />
      </nav>
    </aside>
  );
}

function NavItem({
  to,
  icon,
  label,
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          "group relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
          "overflow-visible",
          isActive
            ? "bg-quiz-lilac text-quiz-purple"
            : "text-slate-600 hover:bg-quiz-lilacHover",
        ].join(" ")
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <>
              <span className="absolute left-0 inset-y-0 w-[8px] bg-quiz-purple rounded-l-full" />
              <span
                className="
                  absolute inset-y-0 left-0 w-[8px]
                  bg-quiz-lilac rounded-l-full
                  translate-x-[4px]
                "
              />
            </>
          )}

          <span
            className={isActive ? "text-quiz-purple" : "text-slate-500 group-hover:text-slate-600"}
            aria-hidden
            style={{ zIndex: 10, position: "relative" }}
          >
            {icon}
          </span>

          <span style={{ zIndex: 10, position: "relative" }}>{label}</span>
        </>
      )}
    </NavLink>
  );
}
