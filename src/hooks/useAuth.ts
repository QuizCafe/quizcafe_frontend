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
    const setUser = useAuthStore((s) => s.setUser)
    const initialized = useRef(false);

    useEffect(() => {
        if (initialized.current) return;
        if (!window.google?.accounts?.id) return;

        window.google.accounts.id.initialize({
        client_id: ENV.GOOGLE_CLIENT_ID,
        callback: async(response: { credential: string}) => {
            try {
                console.log("[Google Login] idToken:", response.credential);
                // 1) 구글 토큰으로 서버 로그인 → 토큰 수령
                const loginResp = await postGoogleLogin({ idToken: response.credential });
                if (!loginResp.success) {
                    throw new Error(`Login failed: ${loginResp.message}`);
                }
                tokenStorage.setTokens(
                    loginResp.data.accessToken,
                    loginResp.data.refreshToken
                );

                // 2) 토큰으로 내 정보 조회
                const meResp = await getMe();
                if (meResp.success && meResp.data.user) {
                    setUser(meResp.data.user);
                }
            } catch (e) {
                console.error("Login failed:", e);
            }
        },
        ux_mode: "popup",
        auto_select: false,
        context: "signin",
        use_fedcm_for_prompt: false,
    });

    initialized.current = true;
    window.google.accounts.id.prompt();
    }, [setUser]);

    const renderButton = (el: HTMLElement | null) => {
        if (!el || !window.google?.accounts?.id) return;
        window.google.accounts.id.renderButton(el, {
            type: "standard",
            shape: "pill",
            theme: "outline",
            size: "large",
            text: "signin_with",
            logo_alignment: "left",
            width: 320
        });
    };

    const promptOneTap = () => {
        window.google?.accounts?.id?.prompt();
    };

    return { renderButton, promptOneTap };
}

