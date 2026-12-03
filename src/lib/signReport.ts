"use client";

// Reports an error that happened on a signing page in the signer's browser to the document's
// history (see /api/sign/public/[token]/log). Never throws, at most 5 per page load.

let sent = 0;
const seen = new Set<string>();

export function reportSignError(token: string | undefined, where: string, err: unknown) {
  try {
    if (!token || sent >= 5) return;
    const e = err as { message?: string; name?: string; digest?: string } | string | null;
    const message = typeof e === "string" ? e : [e?.name, e?.message, e?.digest ? `digest ${e.digest}` : ""].filter(Boolean).join(": ") || String(err);
    const key = `${where}|${message}`;
    if (seen.has(key)) return;
    seen.add(key);
    sent++;
    const translated = typeof document !== "undefined" && !!document.querySelector("font[style*='vertical-align']");
    const body = JSON.stringify({ where, message: `${message}${translated ? " (page was translated)" : ""}` });
    const url = `/api/sign/public/${token}/log`;
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      navigator.sendBeacon(url, new Blob([body], { type: "application/json" }));
    } else {
      fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    }
  } catch {
    /* reporting must never break the page */
  }
}
