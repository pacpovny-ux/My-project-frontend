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

  // Keep the latest onError without re-running the effect on every render.
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  useEffect(() => {
    if (!CLIENT_ID || !box.current) return;
    const el = box.current;
    let cancelled = false;
    let lastWidth = 0;
    let frame = 0;

    const draw = () => {
      if (cancelled || !window.google?.accounts?.id) return;
      const width = Math.round(Math.max(200, Math.min(400, el.clientWidth)));
      if (el.clientWidth === 0 || width === lastWidth) return;
      lastWidth = width;
      el.innerHTML = "";
      window.google.accounts.id.renderButton(el, {
        theme: resolvedTheme === "dark" ? "filled_black" : "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width,
      });
    };

    const init = () => {
      if (cancelled || !window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: async (resp) => {
          setBusy(true);
          try {
            await googleLogin(resp.credential);
            router.push("/dashboard");
          } catch (err) {
            setBusy(false);
            onErrorRef.current?.(err.message);
          }
        },
      });
      draw();
    };

    // Redraw the button when the container changes size (rotate phone, resize window).
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    });
    ro.observe(el);

    let script = null;
    if (window.google?.accounts?.id) {
      init();
    } else {
      script = document.querySelector(`script[src="${GSI_SRC}"]`);
      if (!script) {
        script = document.createElement("script");
        script.src = GSI_SRC;
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener("load", init);
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      script?.removeEventListener("load", init);
    };
  }, [googleLogin, resolvedTheme, router]);

  if (!CLIENT_ID) {
    return (
      <p className="rounded-lg border border-dashed px-3 py-2.5 text-center text-xs text-muted">
        Google sign-in is off. Set NEXT_PUBLIC_GOOGLE_CLIENT_ID in .env.local and restart.
      </p>
    );
  }
  return (
    <div className={`w-full ${busy ? "pointer-events-none opacity-60" : ""}`} aria-busy={busy}>
      <div ref={box} className="flex w-full justify-center overflow-visible" style={{ minHeight: 44 }} />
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