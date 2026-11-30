import { useMemo, useState } from "react";
import { Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import { LayoutDashboard, Package, Boxes, Repeat, Star, Tag, Users, Mail, Database, LogOut, Lock, ExternalLink, AlertTriangle, Menu, X, Plus, Search, EyeOff, Eye } from "lucide-react";
import { Badge, Button, Empty, Field } from "../../components/ui";
import { Logo, Stars } from "../../components/Common";
import { useStore, useToast, newRef } from "../../store/store";
import { categories, products as baseProducts, samples, shipping } from "../../data/shop";
import { ORDER_LABEL, addDays, fmtDate, fmtDateTime, flowFor, isoDate, money, round2 } from "../../lib/utils";

const PIN = "7531";
const SESSION = "glowly:admin";

function Login({ onIn }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy p-5">
      <form onSubmit={(e) => { e.preventDefault(); if (pin === PIN) { sessionStorage.setItem(SESSION, "1"); onIn(); } else setError("Wrong PIN."); }} className="w-full max-w-sm rounded-[2rem] bg-milk p-8 shadow-lift">
        <Logo />
        <h1 className="mt-6 font-display text-4xl font-bold">Store dashboard</h1>
        <p className="mt-1 text-soft">Orders, stock, subscriptions and reviews.</p>
        <Field className="mt-6" label="PIN" type="password" inputMode="numeric" autoFocus value={pin} onChange={(e) => { setPin(e.target.value); setError(""); }} error={error} />
        <Button type="submit" className="mt-5 w-full"><Lock size={16} /> Sign in</Button>
        <p className="mt-4 rounded-2xl bg-aqua/60 px-4 py-3 text-sm">Demo PIN: <b className="tracking-widest">{PIN}</b></p>
        <Link to="/" className="mt-4 block text-center text-sm text-soft">← Back to the shop</Link>
      </form>
    </div>
  );
}

const live = (o) => o.status !== "cancelled";
const tone = (s) => (s === "cancelled" ? "red" : ["delivered", "collected"].includes(s) ? "green" : s === "placed" ? "gold" : "blue");

/* ---------- dashboard ---------- */

function Dashboard() {
  const { state, catalog } = useStore();
  const orders = state.orders.filter(live);
  const revenue = round2(orders.reduce((s, o) => s + o.totals.total, 0));
  const days = Array.from({ length: 14 }, (_, i) => isoDate(addDays(new Date(), i - 13)));
  const byDay = days.map((d) => round2(orders.filter((o) => isoDate(new Date(o.placedAt)) === d).reduce((s, o) => s + o.totals.total, 0)));
  const peak = Math.max(10, ...byDay);
  const sold = {};
  orders.forEach((o) => o.lines.forEach((l) => (sold[l.id] = (sold[l.id] || 0) + l.qty)));
  const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const low = catalog.filter((p) => p.stock <= 5).sort((a, b) => a.stock - b.stock);
  const activeSubs = state.subscriptions.filter((s) => s.status === "active");
  const mrr = round2(activeSubs.reduce((s, x) => s + (x.price * x.qty * 4) / x.weeks, 0));
  const toPack = state.orders.filter((o) => o.status === "placed").length;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        {[["Revenue", money(revenue)], ["Orders", orders.length], ["Avg. order", money(orders.length ? revenue / orders.length : 0)], ["To pack", toPack], ["Subscriptions / month", money(mrr)]].map(([l, v]) => <div key={l} className="rounded-[1.25rem] bg-white p-4 shadow-card"><p className="text-sm text-soft">{l}</p><p className="font-display text-3xl font-bold">{v}</p></div>)}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="rounded-[1.5rem] bg-white p-5 shadow-card">
          <h3 className="font-display text-xl font-bold">Revenue, last 14 days</h3>
          <div className="mt-6 flex h-48 items-end gap-1.5" role="img" aria-label="Revenue per day for the last 14 days">
            {byDay.map((v, i) => (
              <div key={days[i]} className="group flex h-full flex-1 flex-col items-center justify-end">
                <span className="mb-1 text-[10px] text-soft opacity-0 group-hover:opacity-100">{money(v)}</span>
                <div className={`w-full rounded-t-lg ${i === 13 ? "bg-ocean" : "bg-aqua"}`} style={{ height: `${Math.max(2, (v / peak) * 100)}%` }} />
                <span className="mt-1 text-[10px] text-soft">{new Date(days[i]).getDate()}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-[1.5rem] bg-white p-5 shadow-card">
          <h3 className="font-display text-xl font-bold">Best sellers</h3>
          {top.length ? <ol className="mt-4 space-y-3">{top.map(([id, n], i) => { const p = catalog.find((x) => x.id === id); return <li key={id} className="flex items-center gap-3"><span className="w-4 text-sm text-soft">{i + 1}</span><img src={p?.image} alt="" className="h-10 w-10 rounded-lg object-cover" /><span className="min-w-0 flex-1 truncate text-sm font-semibold">{p?.name}</span><span className="text-sm">{n} sold</span></li>; })}</ol> : <p className="mt-4 text-sm text-soft">No sales yet.</p>}
        </section>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-[1.5rem] bg-white p-5 shadow-card">
          <h3 className="flex items-center gap-2 font-display text-xl font-bold"><AlertTriangle size={18} className="text-[#C27A0E]" /> Low stock</h3>
          {low.length ? <ul className="mt-3 divide-y divide-haze">{low.map((p) => <li key={p.id} className="flex items-center justify-between py-2 text-sm"><span>{p.name}</span><Badge tone={p.stock ? "gold" : "red"}>{p.stock ? `${p.stock} left` : "Sold out"}</Badge></li>)}</ul> : <p className="mt-3 text-sm text-soft">Everything is well stocked.</p>}
          <Link to="/admin/products" className="mt-3 inline-block text-sm font-semibold text-ocean">Manage stock →</Link>
        </section>
        <section className="rounded-[1.5rem] bg-white p-5 shadow-card">
          <h3 className="font-display text-xl font-bold">Latest orders</h3>
          {state.orders.length ? <ul className="mt-3 divide-y divide-haze">{state.orders.slice().sort((a, b) => b.placedAt - a.placedAt).slice(0, 6).map((o) => <li key={o.id} className="flex items-center justify-between gap-3 py-2 text-sm"><span><b>{o.id}</b> · {o.customer.name}</span><span className="flex items-center gap-2">{money(o.totals.total)} <Badge tone={tone(o.status)}>{ORDER_LABEL[o.status]}</Badge></span></li>)}</ul> : <p className="mt-3 text-sm text-soft">Load sample data in Settings to see the dashboard in action.</p>}
        </section>
      </div>
    </div>
  );
}

/* ---------- orders ---------- */

function Orders() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [status, setStatus] = useState("open");
  const [q, setQ] = useState("");
  const list = state.orders
    .filter((o) => (status === "all" ? true : status === "open" ? !["delivered", "collected", "cancelled"].includes(o.status) : o.status === status))
    .filter((o) => `${o.id} ${o.customer.name} ${o.customer.email}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.placedAt - a.placedAt);
  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        <label className="flex h-11 flex-1 items-center gap-2 rounded-full bg-white px-4 shadow-card sm:max-w-xs"><Search size={16} className="text-soft" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search orders" aria-label="Search orders" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label>
        {[["open", "Open"], ["all", "All"], ["placed", "To pack"], ["shipped", "Shipped"], ["cancelled", "Cancelled"]].map(([k, l]) => <button key={k} type="button" aria-pressed={status === k} onClick={() => setStatus(k)} className={`rounded-full px-4 text-sm font-semibold ${status === k ? "bg-navy text-milk" : "bg-white shadow-card"}`}>{l}</button>)}
      </div>
      {!list.length ? <Empty icon={Package} title="No orders here" /> : (
        <div className="grid gap-4 xl:grid-cols-2">
          {list.map((o) => {
            const flow = flowFor(o);
            const next = flow[flow.indexOf(o.status) + 1];
            return (
              <article key={o.id} className="rounded-[1.5rem] bg-white p-5 shadow-card">
                <div className="flex items-center justify-between gap-2"><Link to={`/order/${o.id}`} target="_blank" className="font-semibold hover:text-ocean">{o.id}</Link><Badge tone={tone(o.status)}>{ORDER_LABEL[o.status]}</Badge></div>
                <p className="mt-1 text-sm text-soft">{fmtDateTime(o.placedAt)} · {o.customer.name} · {shipping.find((s) => s.id === o.shipping)?.label}</p>
                <ul className="mt-3 space-y-0.5 text-sm">{o.lines.map((l) => <li key={l.id + l.size + l.sub}>{l.qty} × {l.name} <span className="text-soft">({l.size}{l.sub ? ", subscription" : ""})</span></li>)}{o.samples?.length > 0 && <li className="text-soft">+ samples: {o.samples.join(", ")}</li>}</ul>
                {o.wrap && <p className="mt-2 rounded-lg bg-blush/50 px-3 py-1.5 text-xs">Gift wrap{o.note ? `: “${o.note}”` : ""}</p>}
                <p className="mt-2 text-xs text-soft">{o.address}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-haze pt-4">
                  <span className="mr-auto font-display text-2xl font-bold">{money(o.totals.total)}</span>
                  {next && o.status !== "cancelled" && <Button size="sm" onClick={() => { dispatch({ type: "order/status", id: o.id, status: next }); toast(`${o.id}: ${ORDER_LABEL[next]}`); }}>Mark {ORDER_LABEL[next].toLowerCase()}</Button>}
                  {o.status === "placed" && <Button size="sm" variant="ghost" onClick={() => window.confirm("Cancel and refund?") && dispatch({ type: "order/status", id: o.id, status: "cancelled" })}>Cancel</Button>}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------- products ---------- */

function Products() {
  const { dispatch, catalog } = useStore();
  const toast = useToast();
  const [cat, setCat] = useState("all");
  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">{[{ id: "all", label: "All" }, ...categories].map((c) => <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)} className={`rounded-full px-4 py-2 text-sm font-semibold ${cat === c.id ? "bg-navy text-milk" : "bg-white shadow-card"}`}>{c.label}</button>)}</div>
      <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-card">
        <table className="w-full min-w-[720px] text-sm">
          <thead><tr className="border-b border-haze text-left text-soft"><th className="p-4">Product</th><th className="p-4">Price</th><th className="p-4">Stock</th><th className="p-4" /></tr></thead>
          <tbody>
            {catalog.filter((p) => cat === "all" || p.cat === cat).map((p) => (
              <tr key={p.id} className="border-b border-haze last:border-0">
                <td className="p-4"><span className="flex items-center gap-3"><img src={p.image} alt="" className="h-10 w-10 rounded-lg object-cover" /><span><b className="block">{p.name}</b><span className="text-soft">{categories.find((c) => c.id === p.cat)?.label}</span></span></span></td>
                <td className="p-4"><label className="flex items-center gap-1">€<input type="number" min="1" step="0.5" value={p.price} onChange={(e) => dispatch({ type: "edit", id: p.id, patch: { price: Math.max(1, Number(e.target.value)) } })} aria-label={`${p.name} price`} className="h-9 w-20 rounded-full border border-navy/15 px-3" /></label></td>
                <td className="p-4"><span className="flex items-center gap-2"><input type="number" min="0" value={p.stock} onChange={(e) => dispatch({ type: "edit", id: p.id, patch: { stock: Math.max(0, Number(e.target.value)) } })} aria-label={`${p.name} stock`} className="h-9 w-20 rounded-full border border-navy/15 px-3" />{p.stock <= 5 && <Badge tone={p.stock ? "gold" : "red"}>{p.stock ? "Low" : "Out"}</Badge>}</span></td>
                <td className="p-4 text-right"><Button size="sm" variant="outline" onClick={() => { dispatch({ type: "edit", id: p.id, patch: { stock: p.stock + 24 } }); toast(`Restocked ${p.name}`); }}>+24 restock</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-soft">Base prices: {baseProducts.length} products. Changes show on the shop immediately.</p>
    </div>
  );
}

/* ---------- subscriptions ---------- */

function Subscriptions() {
  const { state } = useStore();
  const soon = state.subscriptions.filter((s) => s.status === "active" && new Date(s.next) <= addDays(new Date(), 14)).sort((a, b) => a.next.localeCompare(b.next));
  if (!state.subscriptions.length) return <Empty icon={Repeat} title="No subscriptions yet" />;
  return (
    <div className="space-y-6">
      <section className="rounded-[1.5rem] bg-white p-5 shadow-card">
        <h3 className="font-display text-xl font-bold">Shipping in the next 14 days</h3>
        {soon.length ? <ul className="mt-3 divide-y divide-haze">{soon.map((s) => <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"><span><b>{fmtDate(s.next, { weekday: "short", day: "numeric", month: "short" })}</b> · {s.qty} × {s.name}</span><span className="text-soft">{s.email}</span></li>)}</ul> : <p className="mt-3 text-sm text-soft">Nothing due.</p>}
      </section>
      <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-card">
        <table className="w-full min-w-[680px] text-sm">
          <thead><tr className="border-b border-haze text-left text-soft"><th className="p-4">Product</th><th className="p-4">Customer</th><th className="p-4">Every</th><th className="p-4">Next</th><th className="p-4">Status</th></tr></thead>
          <tbody>{state.subscriptions.map((s) => <tr key={s.id} className="border-b border-haze last:border-0"><td className="p-4">{s.qty} × {s.name}</td><td className="p-4">{s.email}</td><td className="p-4">{s.weeks} weeks</td><td className="p-4">{s.status === "active" ? fmtDate(s.next) : "—"}</td><td className="p-4"><Badge tone={s.status === "active" ? "green" : s.status === "paused" ? "gold" : "red"}>{s.status}</Badge></td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------- reviews ---------- */

function Reviews() {
  const { state, dispatch, catalog } = useStore();
  if (!state.reviews.length) return <Empty icon={Star} title="No customer reviews yet" />;
  return (
    <ul className="grid gap-4 xl:grid-cols-2">
      {state.reviews.map((r) => {
        const p = catalog.find((x) => x.id === r.productId);
        return (
          <li key={r.id} className={`rounded-[1.5rem] bg-white p-5 shadow-card ${r.hidden ? "opacity-50" : ""}`}>
            <div className="flex items-center justify-between gap-2"><Link to={`/p/${r.productId}`} target="_blank" className="text-sm font-semibold hover:text-ocean">{p?.name}</Link><Stars value={r.stars} /></div>
            {r.title && <p className="mt-2 font-semibold">{r.title}</p>}
            <p className="mt-1 text-sm">{r.text}</p>
            <div className="mt-3 flex items-center justify-between text-xs text-soft"><span>{r.name} · {fmtDate(r.at)}{r.verified ? " · verified" : ""}</span>
              <button type="button" onClick={() => dispatch({ type: "review/toggle", id: r.id })} className="flex items-center gap-1 rounded-full bg-shell px-3 py-1.5 font-semibold text-navy">{r.hidden ? <><Eye size={13} /> Publish</> : <><EyeOff size={13} /> Hide</>}</button></div>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- promotions ---------- */

function Promotions() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [f, setF] = useState({ code: "", percent: 10, label: "" });
  const [err, setErr] = useState("");
  const uses = (c) => state.orders.filter((o) => o.promo === c).length;
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <ul className="space-y-3">
        {state.promos.map((p) => (
          <li key={p.code} className="flex flex-wrap items-center gap-4 rounded-[1.5rem] bg-white p-5 shadow-card">
            <code className="rounded-xl bg-aqua px-3 py-1.5 font-mono font-bold">{p.code}</code>
            <span className="min-w-0 flex-1"><b className="block">{p.percent}% off</b><span className="text-sm text-soft">{p.label} · used {uses(p.code)}×</span></span>
            <button type="button" onClick={() => dispatch({ type: "promo/toggle", code: p.code })} className={`rounded-full px-4 py-2 text-sm font-semibold ${p.active ? "bg-mint/15 text-mint" : "bg-[#C2413A]/10 text-[#C2413A]"}`}>{p.active ? "Active" : "Disabled"}</button>
          </li>
        ))}
      </ul>
      <form className="h-fit space-y-4 rounded-[1.5rem] bg-white p-5 shadow-card" onSubmit={(e) => {
        e.preventDefault();
        const code = f.code.trim().toUpperCase().replace(/\s+/g, "");
        if (!/^[A-Z0-9]{3,15}$/.test(code)) return setErr("3–15 letters or numbers.");
        const percent = Math.min(50, Math.max(1, Number(f.percent)));
        dispatch({ type: "promo/add", promo: { code, percent, label: f.label.trim() || `${percent}% off`, active: true } });
        setF({ code: "", percent: 10, label: "" });
        setErr("");
        toast(`${code} created`);
      }}>
        <h3 className="flex items-center gap-2 font-display text-xl font-bold"><Plus size={18} /> New discount code</h3>
        <Field label="Code" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} error={err} placeholder="SUMMER20" />
        <Field label="Percent off" type="number" min={1} max={50} value={f.percent} onChange={(e) => setF({ ...f, percent: e.target.value })} />
        <Field label="Description" value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} placeholder="Summer sale" />
        <Button type="submit" className="w-full">Create code</Button>
      </form>
    </div>
  );
}

/* ---------- customers ---------- */

function Customers() {
  const { state } = useStore();
  const list = useMemo(() => {
    const m = {};
    state.orders.forEach((o) => {
      const c = (m[o.customer.email] ||= { ...o.customer, orders: 0, spent: 0, last: 0 });
      c.orders += 1;
      if (live(o)) c.spent = round2(c.spent + o.totals.total);
      c.last = Math.max(c.last, o.placedAt);
    });
    return Object.values(m).map((c) => ({ ...c, subs: state.subscriptions.filter((s) => s.email === c.email && s.status === "active").length })).sort((a, b) => b.spent - a.spent);
  }, [state.orders, state.subscriptions]);
  if (!list.length) return <Empty icon={Users} title="No customers yet" />;
  return (
    <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-card">
      <table className="w-full min-w-[640px] text-sm">
        <thead><tr className="border-b border-haze text-left text-soft"><th className="p-4">Customer</th><th className="p-4">Orders</th><th className="p-4">Spent</th><th className="p-4">Subscriptions</th><th className="p-4">Last order</th></tr></thead>
        <tbody>{list.map((c) => <tr key={c.email} className="border-b border-haze last:border-0"><td className="p-4"><b className="block">{c.name}</b><span className="text-soft">{c.email}</span></td><td className="p-4">{c.orders}</td><td className="p-4 font-semibold">{money(c.spent)}</td><td className="p-4">{c.subs || "—"}</td><td className="p-4">{fmtDate(c.last)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

function Inbox() {
  const { state, dispatch } = useStore();
  if (!state.messages.length) return <Empty icon={Mail} title="Inbox zero" />;
  return (
    <ul className="space-y-3">
      {state.messages.map((m) => (
        <li key={m.id} className={`rounded-[1.5rem] bg-white p-5 shadow-card ${m.done ? "opacity-60" : ""}`}>
          <div className="flex flex-wrap items-center justify-between gap-2"><p><b>{m.name}</b> <a href={`mailto:${m.email}`} className="text-sm text-soft hover:text-ocean">{m.email}</a>{m.order && <Badge tone="blue">{m.order}</Badge>}</p><span className="text-sm text-soft">{fmtDateTime(m.at)}</span></div>
          <p className="mt-2">{m.message}</p>
          <button type="button" onClick={() => dispatch({ type: "message/done", id: m.id })} className="mt-3 text-sm font-semibold text-ocean">{m.done ? "Reopen" : "Mark as handled"}</button>
        </li>
      ))}
    </ul>
  );
}

/* ---------- settings + sample data ---------- */

const people = [["Arta Krasniqi", "arta@example.com"], ["Blerina Hoxha", "blerina@example.com"], ["Dren Morina", "dren@example.com"], ["Elona Gashi", "elona@example.com"], ["Fjolla Berisha", "fjolla@example.com"], ["Genc Shala", "genc@example.com"], ["Hana Rexhepi", "hana@example.com"], ["Ilir Thaçi", "ilir@example.com"]];

function buildSample() {
  const P = (id) => baseProducts.find((p) => p.id === id);
  const now = Date.now();
  const baskets = [["hydra-serum", "spf50"], ["niacinamide", "aqua-gel"], ["retinol", "barrier-lotion", "cloud-cleanser"], ["vitamin-c"], ["spf50"], ["aha-toner", "hydra-serum"], ["golden-elixir", "quartz-set"], ["discovery-set"], ["bha-serum", "green-tea-gel"], ["milk-cleanser", "ceramide-cream"], ["pink-clay", "hydra-mist"], ["spf50", "niacinamide", "cloud-cleanser"], ["eye-duo"], ["night-cream", "peptide-serum"], ["charcoal-mask", "aqua-gel"], ["hydra-serum"], ["squalane-oil", "barrier-lotion"], ["cica-balm", "aloe-toner"]];
  const orders = baskets.map((ids, i) => {
    const [name, email] = people[i % people.length];
    const at = now - (i * 0.75 + 0.2) * 86400000;
    const lines = ids.map((id, k) => { const p = P(id); const qty = k === 0 && i % 4 === 0 ? 2 : 1; return { id, name: p.name, image: p.image, size: p.sizes[0][0], qty, unit: p.sizes[0][1], total: round2(p.sizes[0][1] * qty), sub: 0 }; });
    const subtotal = round2(lines.reduce((s, l) => s + l.total, 0));
    const ship = i % 5 === 3 ? "pickup" : i % 4 === 1 ? "express" : "standard";
    const delivery = ship === "pickup" ? 0 : ship === "express" ? 6.9 : subtotal >= 35 ? 0 : 3.9;
    const discount = i % 6 === 2 ? round2(subtotal * 0.15) : 0;
    const total = round2(subtotal - discount + delivery);
    const flow = ship === "pickup" ? ["placed", "packed", "ready", "collected"] : ["placed", "packed", "shipped", "delivered"];
    const status = i === 7 ? "cancelled" : flow[Math.min(3, Math.floor(i / 2))];
    return { id: newRef("GL-"), lines, samples: subtotal >= 25 ? [samples[i % 5].name] : [], totals: { subtotal, discount, delivery, wrap: 0, pointsValue: 0, total }, promo: discount ? "GLOW15" : null, shipping: ship, address: ship === "pickup" ? "Pickup" : `Rr. ${["Nëna Terezë", "UÇK", "Fehmi Agani", "Garibaldi"][i % 4]} ${i + 3}, Prishtinë`, customer: { name, email, phone: "+383 44 000 000" }, note: "", wrap: i === 6, payment: "Card •••• 4242", pointsUsed: 0, pointsEarned: Math.floor(total), status, auto: false, placedAt: at, history: [{ status: "placed", at }, ...(status !== "placed" ? [{ status, at: at + 3600000 }] : [])] };
  });
  const sub = (id, k, weeks, days) => { const p = P(id); const [, email] = people[k]; return { id: newRef("SUB-"), productId: id, name: p.name, image: p.image, size: p.sizes[0][0], qty: 1, weeks, price: round2(p.sizes[0][1] * 0.9), next: isoDate(addDays(new Date(), days)), status: "active", address: "Prishtinë", email, createdAt: now - 40 * 86400000 }; };
  const subs = [sub("spf50", 0, 6, 3), sub("hydra-serum", 1, 8, 9), sub("cloud-cleanser", 2, 6, 12), sub("niacinamide", 4, 4, 20)];
  const rev = (productId, stars, title, text, name, skin) => ({ id: newRef("R-"), productId, stars, title, text, name, skin, at: now - Math.random() * 20 * 86400000, verified: true, helpful: Math.floor(Math.random() * 12) });
  const reviews = [
    rev("hydra-serum", 5, "My skin drinks it", "Plump and dewy within days. I use it morning and night under the Aqua Gel Cream.", "Elona", "combination"),
    rev("spf50", 5, "No white cast!", "Finally a sunscreen that disappears on my skin and doesn't pill under makeup.", "Hana", "normal"),
    rev("retinol", 4, "Gentle start", "Some dryness the first week, then smoother skin. Use the barrier lotion with it.", "Dren", "oily"),
    rev("niacinamide", 5, "Pores look smaller", "My T-zone is much less shiny by midday. Great value too.", "Genc", "oily"),
    rev("aha-toner", 3, "Strong but works", "Stings a bit on my cheeks, so I use it twice a week only.", "Fjolla", "sensitive"),
  ];
  const messages = [
    { id: newRef("M-"), name: "Blerina Hoxha", email: "blerina@example.com", order: orders[1].id, message: "Can I change the delivery address for my order? I'll be at work.", at: now - 2 * 3600000 },
    { id: newRef("M-"), name: "Ilir Thaçi", email: "ilir@example.com", order: "", message: "Is the retinol serum safe to use with the vitamin C ampoules?", at: now - 26 * 3600000 },
  ];
  return { orders, subs, reviews, messages };
}

function Settings() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  return (
    <div className="max-w-2xl space-y-5">
      <div className="rounded-[1.5rem] bg-white p-6 shadow-card">
        <h3 className="flex items-center gap-2 font-display text-2xl font-bold"><Database size={20} /> Demo data</h3>
        <p className="mt-2 text-soft">Adds two weeks of orders in every state, four subscriptions, customer reviews and messages.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button onClick={() => { const s = buildSample(); dispatch({ type: "order/import", ...s }); toast(`Added ${s.orders.length} orders and more`); }}>Load sample data</Button>
          <Button variant="outline" onClick={() => { if (window.confirm("Delete all orders, subscriptions, reviews, points and edits on this device?")) { dispatch({ type: "reset" }); toast("Everything reset"); } }}>Reset everything</Button>
        </div>
      </div>
      <div className="rounded-[1.5rem] bg-white p-6 shadow-card text-sm text-soft">
        <p>{state.subscribers.length} newsletter subscriber{state.subscribers.length === 1 ? "" : "s"} · {state.reviews.length} customer reviews · {state.points.reduce((s, p) => s + p.delta, 0)} Glow points outstanding on this device.</p>
      </div>
    </div>
  );
}

/* ---------- shell ---------- */

const nav = [
  { to: "", label: "Overview", icon: LayoutDashboard, el: Dashboard },
  { to: "orders", label: "Orders", icon: Package, el: Orders },
  { to: "products", label: "Products & stock", icon: Boxes, el: Products },
  { to: "subscriptions", label: "Subscriptions", icon: Repeat, el: Subscriptions },
  { to: "reviews", label: "Reviews", icon: Star, el: Reviews },
  { to: "promotions", label: "Discount codes", icon: Tag, el: Promotions },
  { to: "customers", label: "Customers", icon: Users, el: Customers },
  { to: "inbox", label: "Inbox", icon: Mail, el: Inbox },
  { to: "settings", label: "Settings", icon: Database, el: Settings },
];

export default function Admin() {
  const { state, catalog } = useStore();
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(SESSION) === "1");
  const [menu, setMenu] = useState(false);
  if (!authed) return <Login onIn={() => setAuthed(true)} />;
  const badge = { orders: state.orders.filter((o) => o.status === "placed").length, inbox: state.messages.filter((m) => !m.done).length, products: catalog.filter((p) => p.stock <= 5).length };
  return (
    <div className="min-h-screen bg-shell lg:grid lg:grid-cols-[250px_1fr]">
      <aside className={`fixed inset-y-0 left-0 z-40 w-[250px] flex-col bg-navy p-5 text-milk lg:static lg:flex ${menu ? "flex" : "hidden"}`}>
        <Logo light />
        <nav className="mt-8 flex-1 space-y-1">
          {nav.map((n) => (
            <NavLink key={n.to} to={`/admin${n.to ? `/${n.to}` : ""}`} end onClick={() => setMenu(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${isActive ? "bg-milk text-navy" : "text-milk/75 hover:bg-milk/10"}`}>
              <n.icon size={17} /> {n.label}
              {badge[n.to] > 0 && <span className="ml-auto rounded-full bg-aqua px-2 text-xs text-navy">{badge[n.to]}</span>}
            </NavLink>
          ))}
        </nav>
        <Link to="/" className="flex items-center gap-2 px-3 py-2 text-sm text-milk/70 hover:text-milk"><ExternalLink size={15} /> View shop</Link>
        <button type="button" onClick={() => { sessionStorage.removeItem(SESSION); setAuthed(false); }} className="flex items-center gap-2 px-3 py-2 text-left text-sm text-milk/70 hover:text-milk"><LogOut size={15} /> Sign out</button>
      </aside>
      {menu && <div className="fixed inset-0 z-30 bg-navy/40 lg:hidden" onClick={() => setMenu(false)} />}
      <div className="min-w-0 p-5 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <button type="button" className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-card lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu">{menu ? <X /> : <Menu />}</button>
          <h1 className="font-display text-3xl font-bold sm:text-4xl"><Routes>{nav.map((n) => <Route key={n.to} path={n.to || "/"} element={n.label} />)}<Route path="*" element="Dashboard" /></Routes></h1>
        </div>
        <Routes>
          {nav.map((n) => <Route key={n.to} path={n.to || "/"} element={<n.el />} />)}
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    </div>
  );
}
