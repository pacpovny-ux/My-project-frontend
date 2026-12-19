"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const GSI_SRC = "https://accounts.google.com/gsi/client";

export default function OAuthButtons({ onError }) {
  const { googleLogin, resolvedTheme } = useApp();
  const router = useRouter();
  const box = useRef(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!CLIENT_ID || !box.current) return;
    let cancelled = false;

    const init = () => {
      if (cancelled || !window.google?.accounts?.id || !box.current) return;
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: async (resp) => {
          setBusy(true);
          try {
            await googleLogin(resp.credential);
            router.push("/dashboard");
          } catch (err) {
            setBusy(false);
            onError?.(err.message);
          }
        },
      });
      box.current.innerHTML = "";
      window.google.accounts.id.renderButton(box.current, {
        theme: resolvedTheme === "dark" ? "filled_black" : "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width: Math.min(400, box.current.offsetWidth || 360),
      });
    };

    if (window.google?.accounts?.id) {
      init();
      return () => { cancelled = true; };
    }
    let script = document.querySelector(`script[src="${GSI_SRC}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = GSI_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", init);
    return () => {
      cancelled = true;
      script.removeEventListener("load", init);
    };
  }, [googleLogin, resolvedTheme, router, onError]);

  if (!CLIENT_ID) {
    return (
      <p className="rounded-lg border border-dashed px-3 py-2.5 text-center text-xs text-muted">
        Google sign-in is off. Set NEXT_PUBLIC_GOOGLE_CLIENT_ID in .env.local and restart.
      </p>
    );
  }
  return (
    <div className={busy ? "pointer-events-none opacity-60" : ""} aria-busy={busy}>
      <div ref={box} className="flex min-h-[44px] w-full justify-center" />
    </div>
  );
}

export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-3 text-xs text-muted">
      <span className="h-px flex-1 bg-line" /> or continue with email <span className="h-px flex-1 bg-line" />
    </div>
  );
}
