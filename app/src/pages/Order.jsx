import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Package, Printer, Truck, Store, Repeat, Award, Gift, XCircle, Star } from "lucide-react";
import { Badge, Button, Empty } from "../components/ui";
import { useStore, useToast } from "../store/store";
import { shipping } from "../data/shop";
import { ORDER_LABEL, fmtDate, fmtDateTime, flowFor, money } from "../lib/utils";

export default function Order() {
  const { id } = useParams();
  const { state, dispatch } = useStore();
  const toast = useToast();
  const o = state.orders.find((x) => x.id === id);
  if (!o) return <div className="container-x py-20"><Empty icon={Package} title="Order not found" text="It may have been placed on another device." action={<Button to="/shop">Back to the shop</Button>} /></div>;
  const flow = flowFor(o);
  const idx = flow.indexOf(o.status);
  const when = (s) => o.history.find((h) => h.status === s)?.at;
  const subs = state.subscriptions.filter((s) => s.fromOrder === o.id);
  const ship = shipping.find((s) => s.id === o.shipping);
  const done = ["delivered", "collected"].includes(o.status);

  return (
    <div className="container-x max-w-5xl py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-[2.5rem] bg-gradient-to-br from-aqua to-blush/70 p-8 text-center sm:p-12">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-ocean shadow-card">{o.status === "cancelled" ? <XCircle size={30} /> : <Check size={30} />}</span>
        <h1 className="mt-5 font-display text-5xl font-bold tracking-tight">{o.status === "cancelled" ? "Order cancelled" : done ? "Delivered. Enjoy!" : `Thank you, ${o.customer.name.split(" ")[0]}!`}</h1>
        <p className="mt-2 text-navy/70">Order <b>{o.id}</b> · {fmtDateTime(o.placedAt)} · receipt sent to {o.customer.email}</p>
        {o.status !== "cancelled" && <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-semibold"><Award size={15} className="text-ocean" /> +{o.pointsEarned} Glow points{o.pointsUsed ? ` · ${o.pointsUsed} used` : ""}</p>}
      </motion.div>

      {o.status !== "cancelled" && (
        <ol className="mt-10 grid grid-cols-4 gap-2" aria-label="Order progress">
          {flow.map((s, i) => (
            <li key={s} className="text-center">
              <div className={`h-2 rounded-full transition-colors duration-700 ${i <= idx ? "bg-ocean" : "bg-haze"}`} />
              <p className={`mt-3 text-sm font-semibold ${i <= idx ? "" : "text-soft"}`}>{ORDER_LABEL[s]}</p>
              {when(s) && <p className="text-xs text-soft">{fmtDateTime(when(s))}</p>}
            </li>
          ))}
        </ol>
      )}
      {o.auto && !done && o.status !== "cancelled" && <p className="mt-3 text-center text-xs text-soft">Demo: this order moves along by itself over a few minutes.</p>}

      <div className="mt-10 grid gap-6 md:grid-cols-[1.5fr_1fr]">
        <section className="rounded-[2rem] bg-white p-6 shadow-card">
          <div className="flex items-center justify-between"><h2 className="font-display text-2xl font-bold">Items</h2><Badge tone={o.status === "cancelled" ? "red" : done ? "green" : "blue"}>{ORDER_LABEL[o.status]}</Badge></div>
          <ul className="mt-4 divide-y divide-haze">
            {o.lines.map((l) => (
              <li key={l.id + l.size + l.sub} className="flex items-center gap-4 py-3">
                <img src={l.image} alt="" className="h-16 w-14 rounded-xl object-cover" />
                <span className="min-w-0 flex-1"><Link to={`/p/${l.id}`} className="font-semibold hover:text-ocean">{l.name}</Link><span className="block text-sm text-soft">{l.size} × {l.qty}{l.sub ? <> · <Repeat size={12} className="inline" /> every {l.sub} weeks</> : ""}</span></span>
                <span>{money(l.total)}</span>
                {done && <Link to={`/p/${l.id}#reviews`} className="hidden items-center gap-1 rounded-full bg-butter px-3 py-1.5 text-xs font-semibold sm:flex"><Star size={12} /> Review</Link>}
              </li>
            ))}
            {o.samples.map((s) => <li key={s} className="flex items-center gap-4 py-3 text-sm text-soft"><span className="flex h-10 w-14 items-center justify-center"><Gift size={18} className="text-ocean" /></span><span className="flex-1">{s}</span>Free</li>)}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-haze pt-4 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(o.totals.subtotal)}</dd></div>
            {o.totals.discount > 0 && <div className="flex justify-between text-mint"><dt>Discount ({o.promo})</dt><dd>−{money(o.totals.discount)}</dd></div>}
            <div className="flex justify-between"><dt>Delivery · {ship?.label}</dt><dd>{o.totals.delivery ? money(o.totals.delivery) : "Free"}</dd></div>
            {o.totals.wrap > 0 && <div className="flex justify-between"><dt>Gift wrap</dt><dd>{money(o.totals.wrap)}</dd></div>}
            {o.totals.pointsValue > 0 && <div className="flex justify-between text-ocean"><dt>Glow points</dt><dd>−{money(o.totals.pointsValue)}</dd></div>}
            <div className="flex justify-between pt-2 text-base font-semibold"><dt>Paid</dt><dd>{money(o.totals.total)} <span className="font-normal text-soft">· {o.payment}</span></dd></div>
          </dl>
        </section>
        <aside className="space-y-4">
          <div className="rounded-[2rem] bg-shell p-6">
            <h3 className="flex items-center gap-2 font-semibold">{o.shipping === "pickup" ? <Store size={18} className="text-ocean" /> : <Truck size={18} className="text-ocean" />} {o.shipping === "pickup" ? "Pick up from" : "Delivering to"}</h3>
            <p className="mt-2">{o.customer.name}<br />{o.address}<br />{o.customer.phone}</p>
            <p className="mt-2 text-sm text-soft">{ship?.days}</p>
            {o.wrap && <p className="mt-3 text-sm"><Gift size={14} className="mr-1 inline text-ocean" /> Gift wrapped{o.note ? `: “${o.note}”` : ""}</p>}
          </div>
          {subs.length > 0 && (
            <div className="rounded-[2rem] bg-navy p-6 text-milk">
              <p className="flex items-center gap-2 font-semibold"><Repeat size={16} className="text-aqua" /> {subs.length} subscription{subs.length > 1 ? "s" : ""} started</p>
              <ul className="mt-2 space-y-1 text-sm text-milk/75">{subs.map((s) => <li key={s.id}>{s.name}: next {fmtDate(s.next, { day: "numeric", month: "short" })}</li>)}</ul>
              <Button to="/account?tab=subs" size="sm" variant="accent" className="mt-4">Manage</Button>
            </div>
          )}
          <div className="no-print flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => window.print()}><Printer size={15} /> Receipt</Button>
            {o.status === "placed" && <Button variant="ghost" size="sm" onClick={() => { if (window.confirm("Cancel this order? You'll get a full refund.")) { dispatch({ type: "order/status", id: o.id, status: "cancelled" }); dispatch({ type: "points/add", delta: -o.pointsEarned + (o.pointsUsed || 0), reason: `Cancelled ${o.id}` }); toast("Order cancelled and refunded"); } }}><XCircle size={15} /> Cancel order</Button>}
          </div>
        </aside>
      </div>
    </div>
  );
}
