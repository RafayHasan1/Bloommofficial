"use client";

import { useState } from "react";

export function SubscribeForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    let res: Response;
    try {
      res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, topic: "newsletter" }),
      });
    } catch {
      setMsg({ ok: false, text: "We could not connect. Check your internet and try again." });
      setBusy(false);
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setEmail("");
      setMsg({ ok: true, text: "Thanks for joining Bloom." });
    } else {
      setMsg({ ok: false, text: data.error || "That did not work. Please try again." });
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit}>
      <div className="news-row">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" aria-label="Email address" autoComplete="email" />
        <button className="btn btn-white" type="submit" disabled={busy}>{busy ? "Joining…" : "Join Bloom"}</button>
      </div>
      <p className="news-msg" role={msg && !msg.ok ? "alert" : "status"}>{msg?.text}</p>
    </form>
  );
}
