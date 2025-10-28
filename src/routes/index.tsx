import { createBrowserRouter, Navigate } from "react-router-dom";
import App from "@/App";
import LoginPage from "./login/LoginPage";
import QuizListPage from "./quizzes/QuizListPage";
import { useAuthStore } from "@/features/user/store";
import type { JSX } from "react";
import ProtectedShell from "@/components/layout/ProtectedShell";

// "/"로 진입했을 때 로그인 상태에 따라 목적지 결정
function RootRedirect() {
  const user = useAuthStore.getState().user;
  // return <Navigate to={user ? "/quizzes" : "/login"} replace />;
    return <Navigate to={user ? "/quizzes" : "/login"} replace />;
}

function RequireAuth({ children }: { children: JSX.Element }) {
  const user = useAuthStore.getState().user;
  return user ? children : <Navigate to="/login" replace />;
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      // ✅ 초기 진입 시 자동 리다이렉트
      { index: true, element: <RootRedirect /> },

      { path: "login", element: <LoginPage /> },

      {
        element: (
          <RequireAuth>
            <ProtectedShell />
          </RequireAuth>
        ),
        // element: <ProtectedShell />,
        children : [
          { path: "quizzes", element: <QuizListPage /> },
          
        ]
      }

      // { path: "quizzes", element: <RequireAuth><div>퀴즈 리스트</div></RequireAuth> },
      // { path: "rank",    element: <RequireAuth><div>랭크</div></RequireAuth> },
      // { path: "casino",  element: <RequireAuth><div>카지노</div></RequireAuth> },
    ],
  },
]);
