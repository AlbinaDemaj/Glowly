import { Link, useSearchParams } from "react-router-dom";
import { Package, Repeat, Heart, Sparkles, Award, Pause, Play, SkipForward, XCircle, Zap, ArrowRight, Sun, Moon } from "lucide-react";
import { Badge, Button, Empty } from "../components/ui";
import { ProductCard } from "../components/Common";
import { useStore, useToast } from "../store/store";
import { POINT_VALUE, subFrequencies } from "../data/shop";
import { ORDER_LABEL, addDays, byId, fmtDate, isoDate, money } from "../lib/utils";

export default function Account() {
  const { state, dispatch, catalog, balance } = useStore();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "orders";
  const tabs = [
    { id: "orders", label: "Orders", icon: Package, n: state.orders.length },
    { id: "subs", label: "Subscriptions", icon: Repeat, n: state.subscriptions.filter((s) => s.status !== "cancelled").length },
    { id: "wishlist", label: "Wishlist", icon: Heart, n: state.wishlist.length },
    { id: "routines", label: "Routines", icon: Sparkles, n: state.routines.length },
    { id: "points", label: "Glow points", icon: Award, n: balance },
  ];
  const upd = (s, patch, msg) => { dispatch({ type: "sub/update", id: s.id, patch }); toast(msg); };
  const spent = state.orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.totals.total, 0);
  const tier = spent >= 200 ? "Radiant" : spent >= 80 ? "Glowing" : "Fresh";

  return (
    <div className="container-x py-10">
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div>
          <h1 className="font-display text-5xl font-bold tracking-tight sm:text-6xl">{state.profile.name ? `Hi, ${state.profile.name.split(" ")[0]}` : "My account"}</h1>
          <p className="mt-2 text-soft">Orders, subscriptions, wishlist and routines saved on this device.</p>
        </div>
        <div className="rounded-[2rem] bg-navy p-6 text-milk">
          <p className="flex items-center justify-between text-sm text-milk/60">Glow points <Badge tone="blue">{tier} member</Badge></p>
          <p className="mt-1 font-display text-5xl font-bold">{balance}</p>
          <p className="text-sm text-milk/70">Worth {money(Math.floor(balance / 100) * 100 * POINT_VALUE)} at checkout</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-milk/15"><div className="h-full rounded-full bg-aqua" style={{ width: `${(balance % 100)}%` }} /></div>
          <p className="mt-1 text-xs text-milk/60">{100 - (balance % 100)} points to your next €5</p>
        </div>
      </div>

      <div className="mt-8 flex gap-2 overflow-x-auto pb-1 no-scrollbar" role="tablist">
        {tabs.map((t) => <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setParams({ tab: t.id }, { replace: true })} className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold ${tab === t.id ? "bg-navy text-milk" : "bg-white shadow-card"}`}><t.icon size={15} /> {t.label} <span className="opacity-60">{t.n}</span></button>)}
      </div>

      <div className="mt-8">
        {tab === "orders" && (state.orders.length ? (
          <ul className="space-y-3">
            {state.orders.map((o) => (
              <li key={o.id}>
                <Link to={`/order/${o.id}`} className="flex flex-wrap items-center gap-4 rounded-[1.5rem] bg-white p-4 shadow-card hover:shadow-lift sm:p-5">
                  <div className="flex -space-x-3">{o.lines.slice(0, 3).map((l) => <img key={l.id + l.size} src={l.image} alt="" className="h-14 w-12 rounded-xl object-cover ring-4 ring-white" />)}</div>
                  <div className="min-w-0 flex-1"><p className="truncate font-semibold">{o.lines.map((l) => l.name).join(", ")}</p><p className="text-sm text-soft">{o.id} · {fmtDate(o.placedAt)}</p></div>
                  <span className="font-display text-xl font-bold">{money(o.totals.total)}</span>
                  <Badge tone={o.status === "cancelled" ? "red" : ["delivered", "collected"].includes(o.status) ? "green" : "blue"}>{ORDER_LABEL[o.status]}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        ) : <Empty icon={Package} title="No orders yet" action={<Button to="/shop">Start shopping</Button>} />)}

        {tab === "subs" && (state.subscriptions.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {state.subscriptions.map((s) => {
              const active = s.status === "active";
              return (
                <article key={s.id} className={`rounded-[1.75rem] bg-white p-5 shadow-card ${s.status === "cancelled" ? "opacity-60" : ""}`}>
                  <div className="flex gap-4">
                    <img src={s.image} alt="" className="h-20 w-16 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2"><p className="font-semibold leading-tight">{s.name}</p><Badge tone={active ? "green" : s.status === "paused" ? "gold" : "red"}>{s.status}</Badge></div>
                      <p className="text-sm text-soft">{s.size} × {s.qty} · {money(s.price * s.qty)} per delivery</p>
                      {active && <p className="mt-1 text-sm">Next delivery <b>{fmtDate(s.next, { weekday: "short", day: "numeric", month: "short" })}</b></p>}
                    </div>
                  </div>
                  {s.status !== "cancelled" && (
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-haze pt-4">
                      <select value={s.weeks} onChange={(e) => upd(s, { weeks: Number(e.target.value) }, "Frequency updated")} aria-label={`Frequency for ${s.name}`} className="h-9 rounded-full border border-navy/15 bg-white px-3 text-sm">{subFrequencies.map((f) => <option key={f.weeks} value={f.weeks}>{f.label}</option>)}</select>
                      {active && <Button size="sm" variant="outline" onClick={() => upd(s, { next: isoDate(addDays(new Date(s.next), s.weeks * 7)) }, "Skipped one delivery")}><SkipForward size={14} /> Skip</Button>}
                      {active && <Button size="sm" variant="outline" onClick={() => upd(s, { next: isoDate(addDays(new Date(), 1)) }, "Coming tomorrow")}><Zap size={14} /> Send now</Button>}
                      {active ? <Button size="sm" variant="ghost" onClick={() => upd(s, { status: "paused" }, "Paused")}><Pause size={14} /> Pause</Button> : <Button size="sm" onClick={() => upd(s, { status: "active", next: isoDate(addDays(new Date(), s.weeks * 7)) }, "Resumed")}><Play size={14} /> Resume</Button>}
                      <Button size="sm" variant="ghost" onClick={() => window.confirm("Cancel this subscription?") && upd(s, { status: "cancelled" }, "Subscription cancelled")}><XCircle size={14} /> Cancel</Button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : <Empty icon={Repeat} title="No subscriptions" text="Choose “Subscribe & save” on any product for 10% off and automatic refills." action={<Button to="/shop">Browse products</Button>} />)}

        {tab === "wishlist" && (state.wishlist.length ? (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">{state.wishlist.map((id) => byId(catalog, id)).filter(Boolean).map((p) => <ProductCard key={p.id} p={p} />)}</div>
        ) : <Empty icon={Heart} title="Your wishlist is empty" text="Tap the heart on any product to save it here." action={<Button to="/shop">Discover products</Button>} />)}

        {tab === "routines" && (state.routines.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {state.routines.map((r) => (
              <article key={r.id} className="rounded-[1.75rem] bg-white p-5 shadow-card">
                <div className="flex items-center justify-between"><p className="font-display text-2xl font-bold">{r.name}</p><span className="text-sm text-soft">{fmtDate(r.at)}</span></div>
                {[["am", Sun], ["pm", Moon]].map(([k, I]) => <p key={k} className="mt-3 flex items-center gap-2 text-sm"><I size={15} className="text-ocean" /> <span className="flex -space-x-2">{r[k].map((id) => byId(catalog, id)).filter(Boolean).map((p) => <img key={p.id} src={p.image} alt={p.name} title={p.name} className="h-9 w-9 rounded-full object-cover ring-2 ring-white" />)}</span> {r[k].length} steps</p>)}
                <Button size="sm" className="mt-4" to="/routine" onClick={() => dispatch({ type: "routine/set", routine: { am: r.am, pm: r.pm } })}>Open <ArrowRight size={14} /></Button>
              </article>
            ))}
          </div>
        ) : <Empty icon={Sparkles} title="No saved routines" action={<Button to="/routine">Build a routine</Button>} />)}

        {tab === "points" && (state.points.length ? (
          <ul className="divide-y divide-haze rounded-[1.75rem] bg-white px-6 shadow-card">
            {state.points.map((p, i) => <li key={i} className="flex items-center justify-between gap-3 py-4"><span><b className="block">{p.reason}</b><span className="text-sm text-soft">{fmtDate(p.at)}</span></span><span className={`font-display text-xl font-bold ${p.delta < 0 ? "text-[#C2413A]" : "text-mint"}`}>{p.delta > 0 ? "+" : ""}{p.delta}</span></li>)}
          </ul>
        ) : <Empty icon={Award} title="No points yet" text="Earn 1 point per euro and 10 points for every review." action={<Button to="/shop">Start earning</Button>} />)}
      </div>
    </div>
  );
}
