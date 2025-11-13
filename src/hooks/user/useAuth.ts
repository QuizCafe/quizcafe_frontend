import { useEffect, useRef } from "react";
import { ENV } from "@/lib/env";
import { getMe, postGoogleLogin } from "@/features/user/api";
import { tokenStorage } from "@/lib/storage";
import { useAuthStore } from "@/features/user/store";

declare global {
  interface Window {
    google?: any;
  }
}

export function useGoogleAuth() {
  const setUser = useAuthStore((s) => s.setUser);
  const initialized = useRef(false);

  // 1. 구글 credential 콜백
  async function handleCredentialResponse(res: any) {
    try {
      const idToken = res.credential;

      // 서버에 구글 토큰 전달 -> 우리 서버 토큰 받기
      const loginResp = await postGoogleLogin({ idToken });
      // loginResp 형태 예측:
      // { success: true, data: { accessToken, refreshToken } }

      if (!loginResp || !loginResp.success) {
        console.error("login failed:", loginResp);
        return;
      }

      // 액세스/리프레시 토큰 저장
      const accessToken = loginResp.data?.accessToken;
      const refreshToken = loginResp.data?.refreshToken;
      if (accessToken && refreshToken) {
        tokenStorage.setTokens(
          accessToken, refreshToken
        )
      }

      // 내 정보 조회
      const meResp = await getMe();
      // meResp 형태 예측:
      // { success: true, data: { user: { id, name, email, picture? } } }

      const meUser = meResp.data;
      setUser(meUser ?? null);

      console.log("handleCredentialResponse -> setUser:", meUser);
    } catch (err) {
      console.error("handleCredentialResponse error:", err);
    }
  }

  // 2. 구글 SDK 초기화 (한번만)
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    if (!window.google) {
      console.error("Google SDK not found. Did you include the script?");
      // index.html에 아래 스크립트 있어야 함:
      // <script src="https://accounts.google.com/gsi/client" async defer></script>
      return;
    }

    window.google.accounts.id.initialize({
      client_id: ENV.GOOGLE_CLIENT_ID,
      callback: handleCredentialResponse,
      auto_select: false,
    });
  }, []);

  // 3. 버튼 렌더러
  const renderButton = (element: HTMLElement | null) => {
    if (!element || !window.google) return;

    // 버튼 그리기
    window.google.accounts.id.renderButton(element, {
      type: "standard",
      shape: "pill",
      theme: "outline",
      size: "large",
      text: "signin_with",
      logo_alignment: "left",
      width: 320,
    });
  };

  // 4. 원탭 로그인 팝업
  const promptOneTap = () => {
    window.google?.accounts?.id?.prompt();
  };

  return { renderButton, promptOneTap };
}
