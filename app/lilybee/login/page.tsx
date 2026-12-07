"use client";

import { FormEvent, useState } from "react";

export default function LilybeeLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(false);
    const admin = new URLSearchParams(location.search).has("admin");
    const res = await fetch("/api/lilybee/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password, admin }),
    });
    if (!res.ok) {
      setError(true);
      setBusy(false);
      return;
    }
    const onOwnDomain = /lilybee\.site$/.test(location.hostname);
    const next = new URLSearchParams(location.search).get("next") ?? "";
    location.href = admin ? (/^\/lilybee\/admin(\/[a-z-]+)?$/.test(next) ? next : "/lilybee/admin") : onOwnDomain ? "/" : "/lilybee";
  }

  return (
    <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#FAF9F6", color: "#373737", fontFamily: "Helvetica, Arial, sans-serif", fontSize: 11 }}>
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 10, width: 240 }}>
        <p style={{ fontSize: 11, margin: 0 }}>lily buck — editor</p>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
          autoCapitalize="none"
          placeholder="password"
          style={{ border: "0.5px solid rgba(188,188,188,.7)", borderRadius: 24, padding: "9px 14px", fontSize: 16, fontFamily: "inherit", outline: "none", background: "rgba(219,219,219,.7)", color: "#373737" }}
        />
        {error && <p style={{ fontSize: 12, color: "#c00", margin: 0 }}>wrong password</p>}
        <button disabled={busy} style={{ alignSelf: "flex-start", border: "0.5px solid rgba(188,188,188,.7)", borderRadius: 24, background: "rgba(108,108,108,.7)", color: "#F8F8F8", padding: "7px 16px", fontSize: 11, cursor: "pointer", fontFamily: "inherit" }}>
          {busy ? "…" : "enter"}
        </button>
      </form>
    </main>
  );
}
