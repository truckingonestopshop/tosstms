"use client";

import { useEffect } from "react";
import { reportSignError } from "@/lib/signReport";

// Last-resort error screen for the whole app (replaces Next's "This page couldn't load"): a clear
// Reload button, one automatic reload, and on a signing page the error goes to the document's
// history.

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    const m = typeof window !== "undefined" ? window.location.pathname.match(/^\/sign\/([a-f0-9]{48})/) : null;
    if (m) reportSignError(m[1], "app error screen", error);
    try {
      const key = `toss:retried:${window.location.pathname}`;
      const last = Number(sessionStorage.getItem(key) || 0);
      if (Date.now() - last > 120_000) {
        sessionStorage.setItem(key, String(Date.now()));
        window.location.reload();
      }
    } catch {
      /* show the button */
    }
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0d0d0f", color: "#f4f4f5", fontFamily: "Arial, Helvetica, sans-serif" }}>
        <div style={{ textAlign: "center", padding: 24, maxWidth: 420 }}>
          <div style={{ fontWeight: 700, fontSize: 18 }}>Something went wrong</div>
          <p style={{ color: "#a1a1aa", fontSize: 14, lineHeight: 1.5 }}>Please reload the page. If your browser offered to translate it, try it without translating.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{ background: "#F28C38", color: "#000", border: 0, borderRadius: 10, padding: "10px 18px", fontWeight: 700, fontSize: 14, cursor: "pointer" }}
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
