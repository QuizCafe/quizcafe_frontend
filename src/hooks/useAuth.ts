import { useEffect, useRef } from "react";
import { ENV } from "@/lib/env";
import { postGoogleLogin } from "@/features/user/api";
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
                const { user } = await postGoogleLogin({ idToken: response.credential });
                setUser(user);
            } catch (e) {
                console.error("Login failed:", e);
            }
        },
        ux_mode: "popup",
        auto_select: false,
        context: "signin",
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

