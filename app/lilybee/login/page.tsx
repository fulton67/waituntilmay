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
    location.href = admin ? "/lilybee/admin" : onOwnDomain ? "/" : "/lilybee";
  }

  return (
    <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff", fontFamily: "Helvetica, Arial, sans-serif" }}>
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 10, width: 240 }}>
        <p style={{ fontSize: 13, color: "#555", margin: 0 }}>lily buck</p>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
          autoCapitalize="none"
          placeholder="password"
          style={{ border: "none", borderBottom: "1px solid #000", padding: "6px 0", fontSize: 16, fontFamily: "inherit", outline: "none", background: "transparent" }}
        />
        {error && <p style={{ fontSize: 12, color: "#c00", margin: 0 }}>wrong password</p>}
        <button disabled={busy} style={{ alignSelf: "flex-start", border: "none", background: "none", padding: 0, fontSize: 13, textDecoration: "underline", cursor: "pointer", fontFamily: "inherit" }}>
          {busy ? "…" : "enter"}
        </button>
      </form>
    </main>
  );
}
