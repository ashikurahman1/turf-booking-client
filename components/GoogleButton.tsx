"use client";
// Google sign-in button. Renders only when a Google client id is configured,
// so the app still works with plain email/password when it is not set.
// It opens Google in the same tab, not in a popup, because browsers and ad
// blockers often stop popups. Google then posts the result to our API, which
// sets the login cookie and opens the `returnTo` page.
import { useEffect, useRef } from "react";

// Minimal typing for the Google Identity Services global.
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (opts: { client_id: string; ux_mode: "redirect"; login_uri: string }) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
        };
      };
    };
  }
}

export default function GoogleButton({ returnTo }: { returnTo: string }) {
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
        ux_mode: "redirect",
        // This exact address must be listed in the Google Cloud console.
        login_uri: `${window.location.origin}/api/auth/google/return`,
      });
      if (ref.current)
        window.google?.accounts.id.renderButton(ref.current, {
          theme: "outline",
          size: "large",
          state: returnTo,
          // Google needs a number: as wide as the form, within its limits of 200 to 400.
          width: Math.min(400, Math.max(200, ref.current.clientWidth)),
        });
    };
    document.body.appendChild(script);
    return () => {
      script.remove();
    };
  }, [clientId, returnTo]);

  if (!clientId) return null;
  return <div ref={ref} className="flex justify-center" />;
}
