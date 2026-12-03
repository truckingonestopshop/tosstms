"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { RotateCcw, ShieldCheck } from "lucide-react";
import { reportSignError } from "@/lib/signReport";

// The signing page's own error screen (instead of "This page couldn't load"): the error goes to
// the document's history, the page reloads once by itself, and otherwise the signer gets a clear
// Reload button. Nothing they signed is lost: signing only counts once the server saved it.

export default function SignError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const params = useParams<{ token: string }>();
  const token = params?.token;

  useEffect(() => {
    reportSignError(token, "error screen", error);
    // one automatic retry per link every 2 minutes
    try {
      const key = `tosssign:retried:${token}`;
      const last = Number(sessionStorage.getItem(key) || 0);
      if (Date.now() - last > 120_000) {
        sessionStorage.setItem(key, String(Date.now()));
        window.location.reload();
      }
    } catch {
      /* private mode: show the button */
    }
  }, [error, token]);

  return (
    <div className="min-h-dvh bg-bg">
      <header className="border-b border-line bg-surface px-4 py-3">
        <div className="mx-auto flex max-w-3xl items-center gap-2 text-sm font-semibold text-fg">
          <span className="rounded bg-[#F28C38] px-1.5 py-0.5 text-xs font-bold text-black">TOSS</span> TossSign
          <span className="ml-auto inline-flex items-center gap-1 text-xs font-normal text-fg-3">
            <ShieldCheck className="h-3.5 w-3.5" /> Secure, sealed signing
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10 text-center">
        <h1 className="text-lg font-semibold text-fg">Something went wrong showing this document</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-fg-2">Please reload the page. If your browser offered to translate it, try it without translating.</p>
        <div className="mt-5 flex justify-center gap-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#F28C38] px-4 py-2 text-sm font-semibold text-black"
          >
            <RotateCcw className="h-4 w-4" /> Reload
          </button>
          <button type="button" onClick={reset} className="rounded-[10px] border border-line px-4 py-2 text-sm font-semibold text-fg">
            Try again
          </button>
        </div>
      </main>
    </div>
  );
}
