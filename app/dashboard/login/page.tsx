"use client";

import { useState } from "react";

export default function LoginPage() {
  const [username, setU] = useState("");
  const [password, setP] = useState("");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      const t = await res.json().catch(() => ({}));
      setErr(t.message || "Login gagal");
      return;
    }
    window.location.href = "/dashboard";
  }

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 520, margin: "0 auto" }}>
        <h1 className="h1">Login Admin</h1>
        <p className="muted">Dashboard untuk update materi, rate premi, link produk, dan kisah sukses.</p>
        <div className="hr" />
        <form onSubmit={submit} className="row" style={{ flexDirection: "column" }}>
          <input placeholder="Username" value={username} onChange={(e) => setU(e.target.value)} />
          <input placeholder="Password" type="password" value={password} onChange={(e) => setP(e.target.value)} />
          <button type="submit">Masuk</button>
          {err ? <p className="small" style={{ color: "#ffb4b4" }}>{err}</p> : null}
        </form>
        <p className="small" style={{ marginTop: 10 }}>
          Tips: set <code>ADMIN_USERNAME</code> & <code>ADMIN_PASSWORD</code> di environment Vercel.
        </p>
      </div>
    </div>
  );
}
