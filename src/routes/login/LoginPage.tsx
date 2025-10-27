import { useEffect, useRef } from "react";
import { useGoogleAuth } from "@/hooks/useAuth";
import { useAuthStore } from "@/features/user/store";
import { useNavigate } from "react-router-dom";
// 로고 파일 위치에 맞게 경로 수정 (예: src/assets/logo.svg or .png)
import logo from "@/assets/logo.svg";

export default function LoginPage() {
  const btnRef = useRef<HTMLDivElement>(null);
  const { renderButton, promptOneTap } = useGoogleAuth();
  const user = useAuthStore((s) => s.user);
  const nav = useNavigate();

  useEffect(() => {
    renderButton(btnRef.current);
    promptOneTap();
  }, [renderButton, promptOneTap]);

  useEffect(() => {
    if (user) nav("/quizzes");
  }, [user, nav]);

  return (
    <div className="min-h-[70dvh] grid place-items-center p-6">
      <div className="w-full max-w-md space-y-6 text-center">
        <img src={logo} alt="QuizLand" className="mx-auto h-48" />
        <div ref={btnRef} className="flex justify-center scale-120 [transform-origin:center] w-[320px] mx-auto" />
        <p className="text-sm text-gray-500">Google 계정으로 로그인하세요.</p>
      </div>
    </div>
  );
}
