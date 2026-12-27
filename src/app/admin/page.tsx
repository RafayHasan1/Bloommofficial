"use client";

import { useCallback, useEffect, useState } from "react";
import { ORDER_STATUSES, PAYMENT_METHODS, type OrderStatus } from "@/lib/config";
import type { Order } from "@/lib/db";
import { rs } from "@/lib/format";

export default function AdminPage() {
  const [state, setState] = useState<"loading" | "login" | "ready">("loading");
  const [orders, setOrders] = useState<Order[]>([]);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/orders", { cache: "no-store" });
    if (res.status === 401) {
      setState("login");
      return;
    }
    const data = await res.json();
    setOrders(data.orders);
    setState("ready");
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setError((await res.json()).error || "Could not log in.");
      return;
    }
    setPassword("");
    load();
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setOrders([]);
    setState("login");
  }

  async function setStatus(id: string, status: OrderStatus) {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) load();
  }

  if (state === "loading") return <div className="wrap" style={{ padding: 40 }}>Loading…</div>;

  if (state === "login") {
    return (
      <div className="wrap" style={{ maxWidth: 420, padding: "80px 20px" }}>
        <h1 style={{ fontSize: 40, marginBottom: 20 }}>Bloom admin</h1>
        <form onSubmit={login} className="panel">
          <label className={`fld${error ? " bad" : ""}`}>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
            <span className="err">{error}</span>
          </label>
          <button className="btn btn-primary btn-block" type="submit">Log in</button>
        </form>
      </div>
    );
  }

  const shown = orders.filter((o) => filter === "all" || o.status === filter);
  const revenue = orders.filter((o) => o.status !== "cancelled").reduce((a, o) => a + o.total, 0);

  return (
    <div className="wrap" style={{ padding: "30px 20px 80px" }}>
      <div className="sec-head">
        <div>
          <h1 style={{ fontSize: 40 }}>Orders</h1>
          <p>{orders.length} orders · {rs(revenue)} excluding cancelled</p>
        </div>
        <div className="controls">
          <button className="chip" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>All</button>
          {ORDER_STATUSES.map((s) => (
            <button key={s} className="chip" aria-pressed={filter === s} onClick={() => setFilter(s)}>{s}</button>
          ))}
          <button className="chip" onClick={load}>Refresh</button>
          <button className="chip" onClick={logout}>Log out</button>
        </div>
      </div>

      {shown.length === 0 && <div className="empty">No orders here yet.</div>}

      {shown.map((o) => {
        const wa = "92" + o.customer.phone.replace(/^0/, "");
        return (
          <div className="panel" key={o.id}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
              <div>
                <b style={{ fontSize: 18 }}>{o.id}</b>
                <div style={{ color: "var(--muted)", fontSize: 14 }}>{new Date(o.createdAt).toLocaleString("en-PK")}</div>
              </div>
              <select className="sort" value={o.status} onChange={(e) => setStatus(o.id, e.target.value as OrderStatus)} aria-label="Order status">
                {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 20, marginTop: 14 }}>
              <div>
                <b>{o.customer.name}</b>
                <div>{o.customer.phone} · <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">WhatsApp</a></div>
                {o.customer.email && <div>{o.customer.email}</div>}
                <div style={{ color: "var(--muted)" }}>{o.customer.address}, {o.customer.city} {o.customer.postalCode}</div>
                {o.customer.note && <div style={{ marginTop: 6 }}>Note: {o.customer.note}</div>}
              </div>
              <div>
                {o.items.map((i, idx) => (
                  <div key={idx}>
                    {i.qty} × {i.name}{i.color ? ` (${i.color})` : ""}{i.size ? ` ${i.size}` : ""}
                    {i.free ? <span style={{ color: "var(--muted)" }}> + {i.free}</span> : null}
                  </div>
                ))}
              </div>
              <div>
                <div>Subtotal {rs(o.subtotal)}</div>
                <div>Delivery {o.shipping ? rs(o.shipping) : "Free"}</div>
                <b>Total {rs(o.total)}</b>
                <div style={{ color: "var(--muted)", marginTop: 6 }}>
                  {PAYMENT_METHODS[o.paymentMethod].name}
                  {o.walletNumber ? ` · wallet ${o.walletNumber}` : ""}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
