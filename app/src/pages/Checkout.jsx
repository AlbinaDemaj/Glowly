import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, ShoppingBag, Tag, X, Award, Gift, Repeat } from "lucide-react";
import { Button, Empty, Field } from "../components/ui";
import { useStore, useToast, newRef } from "../store/store";
import { POINT_VALUE, samples as sampleList, shipping, store } from "../data/shop";
import { addDays, cardMask, cartLines, isoDate, money, totals, validate, validators } from "../lib/utils";

const cities = ["Prishtinë", "Prizren", "Pejë", "Gjakovë", "Ferizaj", "Gjilan", "Mitrovicë", "Other"];

export default function Checkout() {
  const { state, dispatch, catalog, balance } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const lines = cartLines(state.cart, catalog);
  const pr = state.profile;
  const [f, setF] = useState({ email: pr.email || "", name: pr.name || "", phone: pr.phone || "", address: pr.address || "", city: pr.city || "Prishtinë", zip: pr.zip || "", card: "", expiry: "", cvc: "", note: "" });
  const [ship, setShip] = useState("standard");
  const [promoIn, setPromoIn] = useState("");
  const [promo, setPromo] = useState(null);
  const [promoErr, setPromoErr] = useState("");
  const [usePoints, setUsePoints] = useState(0);
  const [wrap, setWrap] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  if (!lines.length) return <div className="container-x py-20"><Empty icon={ShoppingBag} title="Your bag is empty" action={<Button to="/shop">Start shopping</Button>} /></div>;

  const maxPoints = Math.floor(balance / 100) * 100;
  const t = totals(lines, { shippingId: ship, promo, points: usePoints, wrap });
  const up = (k) => (e) => setF({ ...f, [k]: cardMask(k, e.target.value) });
  const outOfStock = lines.filter((l) => l.product.stock < l.qty);

  const applyPromo = () => {
    const c = promoIn.trim().toUpperCase();
    const p = state.promos.find((x) => x.code === c && x.active);
    if (!p) return setPromoErr("That code isn't valid.");
    setPromo(p);
    setPromoIn("");
    setPromoErr("");
    toast(`${p.code} applied`);
  };

  const submit = (e) => {
    e.preventDefault();
    if (outOfStock.length) return toast(`${outOfStock[0].product.name}: only ${outOfStock[0].product.stock} left`, "error");
    const rules = { email: validators.email, name: validators.name, phone: validators.phone };
    if (ship !== "pickup") Object.assign(rules, { address: (v) => (v.trim().length >= 5 ? "" : "Enter a street address.") });
    if (t.total > 0) Object.assign(rules, { card: validators.card, expiry: validators.expiry, cvc: validators.cvc });
    const errs = validate(f, rules);
    setErrors(errs);
    if (Object.keys(errs).length) return toast("Please check the highlighted fields", "error");
    setBusy(true);
    setTimeout(() => {
      const id = newRef("GL-");
      const now = Date.now();
      const order = {
        id,
        lines: lines.map((l) => ({ id: l.id, name: l.product.name, image: l.product.image, size: l.size, qty: l.qty, unit: l.unit, total: l.total, sub: l.sub })),
        samples: state.samples.map((s) => sampleList.find((x) => x.id === s)?.name).filter(Boolean),
        totals: t,
        promo: promo?.code || null,
        shipping: ship,
        address: ship === "pickup" ? store.address : `${f.address.trim()}, ${f.zip ? `${f.zip} ` : ""}${f.city}`,
        customer: { name: f.name.trim(), email: f.email.trim().toLowerCase(), phone: f.phone.trim() },
        note: f.note.trim(),
        wrap,
        payment: t.total > 0 ? `Card •••• ${f.card.replace(/\s/g, "").slice(-4)}` : "Glow points",
        pointsUsed: usePoints,
        pointsEarned: Math.floor(t.total),
        status: "placed",
        auto: true,
        placedAt: now,
        history: [{ status: "placed", at: now }],
      };
      const subs = lines.filter((l) => l.sub).map((l) => ({ id: newRef("SUB-"), productId: l.id, name: l.product.name, image: l.product.image, size: l.size, qty: l.qty, weeks: l.sub, price: l.unit, next: isoDate(addDays(new Date(), l.sub * 7)), status: "active", address: order.address, email: order.customer.email, createdAt: now, fromOrder: id }));
      dispatch({ type: "order/place", order, subs, profile: { email: order.customer.email, name: order.customer.name, phone: order.customer.phone, address: f.address.trim(), city: f.city, zip: f.zip } });
      navigate(`/order/${id}`);
    }, 800);
  };

  return (
    <div className="container-x py-10">
      <h1 className="font-display text-5xl font-bold tracking-tight">Checkout</h1>
      <form noValidate onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_420px]">
        <div className="min-w-0 space-y-6">
          <section className="grid gap-4 rounded-[2rem] bg-white p-6 shadow-card sm:grid-cols-2 sm:p-8">
            <h2 className="font-display text-2xl font-bold sm:col-span-2">1. Contact</h2>
            <Field className="sm:col-span-2" label="Email" type="email" autoComplete="email" value={f.email} onChange={up("email")} error={errors.email} hint="For your receipt and tracking" />
            <Field label="Full name" autoComplete="name" value={f.name} onChange={up("name")} error={errors.name} />
            <Field label="Phone" type="tel" autoComplete="tel" value={f.phone} onChange={up("phone")} error={errors.phone} />
          </section>

          <section className="rounded-[2rem] bg-white p-6 shadow-card sm:p-8">
            <h2 className="font-display text-2xl font-bold">2. Delivery</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {shipping.map((s) => {
                const fee = s.id === "standard" && t.subtotal - t.discount >= 35 ? 0 : s.fee;
                return (
                  <label key={s.id} className={`flex cursor-pointer flex-col rounded-2xl border-2 p-4 ${ship === s.id ? "border-navy bg-milk" : "border-haze"}`}>
                    <span className="flex items-center justify-between"><span className="flex items-center gap-2"><input type="radio" name="ship" checked={ship === s.id} onChange={() => setShip(s.id)} className="accent-[#2B59C3]" /><b>{s.label}</b></span><span className="text-sm">{fee ? money(fee) : "Free"}</span></span>
                    <span className="mt-1 pl-6 text-sm text-soft">{s.days}</span>
                  </label>
                );
              })}
            </div>
            {ship !== "pickup" ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
                <Field label="Street address" autoComplete="street-address" value={f.address} onChange={up("address")} error={errors.address} />
                <Field as="select" label="City" value={f.city} onChange={up("city")}>{cities.map((c) => <option key={c}>{c}</option>)}</Field>
                <Field label="Postcode (optional)" value={f.zip} onChange={up("zip")} />
              </div>
            ) : <p className="mt-5 rounded-2xl bg-shell p-4 text-sm">Pick up from our studio at {store.address}. We'll text you when it's ready.</p>}
            <label className="mt-5 flex items-center gap-3 text-[15px]"><input type="checkbox" checked={wrap} onChange={(e) => setWrap(e.target.checked)} className="h-4 w-4 accent-[#2B59C3]" /><Gift size={16} className="text-ocean" /> Gift wrap with a handwritten card (+€3)</label>
            {wrap && <Field className="mt-3" as="textarea" label="Card message" maxLength={160} value={f.note} onChange={up("note")} />}
          </section>

          <section className="rounded-[2rem] bg-white p-6 shadow-card sm:p-8">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold"><Lock size={18} /> 3. Payment</h2>
            {t.total > 0 ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
                <Field label="Card number" inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" value={f.card} onChange={up("card")} error={errors.card} />
                <Field label="Expiry" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" value={f.expiry} onChange={up("expiry")} error={errors.expiry} />
                <Field label="CVC" inputMode="numeric" autoComplete="cc-csc" placeholder="123" value={f.cvc} onChange={up("cvc")} error={errors.cvc} />
              </div>
            ) : <p className="mt-4 rounded-2xl bg-mint/10 p-4 text-sm">Your Glow points cover the whole order.</p>}
            <p className="mt-3 text-xs text-soft">Demo checkout: no real payment is taken. Try 4242 4242 4242 4242.</p>
          </section>
        </div>

        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <div className="rounded-[2rem] bg-shell p-6">
            <h2 className="font-display text-2xl font-bold">Summary</h2>
            <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
              {lines.map((l) => (
                <li key={l.key} className="flex items-center gap-3">
                  <span className="relative"><img src={l.product.image} alt="" className="h-14 w-12 rounded-lg object-cover" /><span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-navy text-[11px] text-milk">{l.qty}</span></span>
                  <span className="min-w-0 flex-1 text-sm leading-tight">{l.product.name}<span className="block text-soft">{l.size}{l.sub ? <> · <Repeat size={11} className="inline" /> every {l.sub} wks</> : ""}</span></span>
                  <span className="text-sm tabular-nums">{money(l.total)}</span>
                </li>
              ))}
              {state.samples.map((s) => <li key={s} className="flex items-center gap-3 text-sm text-soft"><Gift size={16} className="ml-3 text-ocean" /> <span className="flex-1">{sampleList.find((x) => x.id === s)?.name}</span> Free</li>)}
            </ul>

            <div className="mt-5 space-y-3 border-t border-navy/10 pt-5">
              {promo ? (
                <p className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-sm"><span className="flex items-center gap-2"><Tag size={14} className="text-mint" /> {promo.code} · {promo.label}</span><button type="button" onClick={() => setPromo(null)} aria-label="Remove code"><X size={15} /></button></p>
              ) : (
                <div>
                  <div className="flex gap-2"><input value={promoIn} onChange={(e) => { setPromoIn(e.target.value); setPromoErr(""); }} placeholder="Discount code" aria-label="Discount code" className="h-11 min-w-0 flex-1 rounded-full border border-navy/15 bg-white px-4 text-sm uppercase outline-none focus:border-navy" /><Button type="button" size="sm" variant="outline" className="h-11" onClick={applyPromo}>Apply</Button></div>
                  {promoErr && <p className="mt-1 text-sm text-[#C2413A]">{promoErr}</p>}
                </div>
              )}
              <div className="rounded-xl bg-white p-3 text-sm">
                <p className="flex items-center justify-between"><span className="flex items-center gap-2"><Award size={15} className="text-ocean" /> Glow points</span><b>{balance} pts</b></p>
                {maxPoints >= 100 ? (
                  <>
                    <input type="range" min={0} max={maxPoints} step={100} value={usePoints} onChange={(e) => setUsePoints(Number(e.target.value))} aria-label="Points to use" className="mt-2 w-full accent-[#2B59C3]" />
                    <p className="text-soft">Using {usePoints} points = −{money(usePoints * POINT_VALUE)}</p>
                  </>
                ) : <p className="mt-1 text-soft">Collect 100 points to get €5 off.</p>}
              </div>
            </div>

            <dl className="mt-5 space-y-2 border-t border-navy/10 pt-5 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(t.subtotal)}</dd></div>
              {t.discount > 0 && <div className="flex justify-between text-mint"><dt>Discount</dt><dd>−{money(t.discount)}</dd></div>}
              <div className="flex justify-between"><dt>Delivery</dt><dd>{t.delivery ? money(t.delivery) : "Free"}</dd></div>
              {t.wrap > 0 && <div className="flex justify-between"><dt>Gift wrap</dt><dd>{money(t.wrap)}</dd></div>}
              {t.pointsValue > 0 && <div className="flex justify-between text-ocean"><dt>Glow points</dt><dd>−{money(t.pointsValue)}</dd></div>}
              <div className="flex items-baseline justify-between border-t border-navy/10 pt-3"><dt className="font-semibold">Total</dt><dd className="font-display text-3xl font-bold">{money(t.total)}</dd></div>
              <p className="text-right text-xs text-soft">You'll earn {Math.floor(t.total)} Glow points</p>
            </dl>
            <Button type="submit" size="lg" className="mt-5 w-full" disabled={busy}>{busy ? "Placing order…" : t.total > 0 ? `Pay ${money(t.total)}` : "Place order"}</Button>
          </div>
        </aside>
      </form>
    </div>
  );
}
