"use client";
// Google sign-in button. Renders only when a Google client id is configured,
// so the app still works with plain email/password when it is not set.
import { useEffect, useRef } from "react";

// Minimal typing for the Google Identity Services global.
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (opts: { client_id: string; callback: (r: { credential: string }) => void }) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
        };
      };
    };
  }
}

export default function GoogleButton({ onCredential }: { onCredential: (credential: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => {
      window.google?.accounts.id.initialize({
        client_id: clientId,
        callback: (r) => onCredential(r.credential),
      });
      if (ref.current)
        window.google?.accounts.id.renderButton(ref.current, {
          theme: "outline",
          size: "large",
          width: 320,
        });
    };
    document.body.appendChild(script);
    return () => {
      script.remove();
    };
  }, [clientId, onCredential]);

  if (!clientId) return null;
  return <div ref={ref} className="flex justify-center" />;
}
