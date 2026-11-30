import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ShoppingBag, Sun, Moon, Repeat, Truck, Plus, AlertTriangle, FlaskConical, ThumbsUp, Check, Star } from "lucide-react";
import { Badge, Button, Field, Modal, QtyStepper } from "../components/ui";
import { ProductCard, Stars, WishButton, useAddToBag } from "../components/Common";
import { useStore, useToast, newRef } from "../store/store";
import { FREE_SHIPPING_OVER, SUB_DISCOUNT, categories, concerns, skinTypes, steps, subFrequencies } from "../data/shop";
import { ingredient, money, ratingFor, sortByLayer, subPrice, validate, validators } from "../lib/utils";
import NotFound from "./NotFound";

export default function Product() {
  const { id } = useParams();
  const { state, dispatch, catalog } = useStore();
  const toast = useToast();
  const add = useAddToBag();
  const p = catalog.find((x) => x.id === id);
  const [size, setSize] = useState(null);
  const [qty, setQty] = useState(1);
  const [sub, setSub] = useState(0);
  const [tab, setTab] = useState("about");
  const [writing, setWriting] = useState(false);
  const [rf, setRf] = useState({ stars: 0, title: "", text: "", name: state.profile.name || "", skin: "" });
  const [rErr, setRErr] = useState({});
  const [starFilter, setStarFilter] = useState(0);

  useEffect(() => {
    if (p) dispatch({ type: "recent", id: p.id });
    setSize(null);
    setQty(1);
    setSub(0);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!p) return <NotFound />;

  const chosen = p.sizes.find(([s]) => s === size) || p.sizes[0];
  const unit = sub ? subPrice(chosen[1]) : chosen[1];
  const r = ratingFor(p, state.reviews);
  const out = p.stock <= 0;
  const avoid = [...new Set(p.ingredients.flatMap((i) => ingredient(i)?.avoid || []))].filter((x) => !p.ingredients.includes(x));
  const complete = catalog.filter((x) => x.id !== p.id && x.step !== p.step && x.cat !== "set" && x.skin.some((s) => p.skin.includes(s)) && x.stock > 0).sort((a, b) => Number(Boolean(b.bestseller)) - Number(Boolean(a.bestseller)));
  const picks = [...new Map(complete.map((x) => [x.step, x])).values()].slice(0, 3);
  const recent = state.recent.filter((x) => x !== p.id).map((x) => catalog.find((c) => c.id === x)).filter(Boolean).slice(0, 4);
  const reviews = r.mine.filter((x) => !starFilter || x.stars === starFilter).sort((a, b) => (b.helpful || 0) - (a.helpful || 0) || b.at - a.at);
  const times = p.time === "both" ? ["am", "pm"] : [p.time];

  const addToRoutine = (time) => {
    const list = state.routine[time];
    if (list.includes(p.id)) return toast("Already in your routine");
    dispatch({ type: "routine/set", routine: { ...state.routine, [time]: sortByLayer([...list, p.id], catalog) } });
    toast(`Added to your ${time === "am" ? "morning" : "evening"} routine`);
  };

  const submitReview = (e) => {
    e.preventDefault();
    const errs = validate(rf, { stars: (v) => (v ? "" : "Choose a rating."), name: validators.name, text: (v) => (v.trim().length >= 15 ? "" : "Tell others a bit more (15+ characters).") });
    setRErr(errs);
    if (Object.keys(errs).length) return;
    dispatch({ type: "review/add", review: { id: newRef("R-"), productId: p.id, ...rf, title: rf.title.trim(), text: rf.text.trim(), name: rf.name.trim(), at: Date.now(), verified: state.orders.some((o) => o.lines.some((l) => l.id === p.id)), helpful: 0 } });
    dispatch({ type: "points/add", delta: 10, reason: `Review of ${p.name}` });
    setWriting(false);
    setRf({ stars: 0, title: "", text: "", name: rf.name, skin: "" });
    toast("Thanks! +10 Glow points for your review");
  };

  return (
    <div className="container-x py-8">
      <Link to={`/shop?cat=${p.cat}`} className="inline-flex items-center gap-1 text-sm text-soft hover:text-navy"><ArrowLeft size={15} /> {categories.find((c) => c.id === p.cat)?.label}</Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="relative lg:sticky lg:top-28 lg:h-fit">
          <div className="overflow-hidden rounded-[2.5rem] bg-shell"><img src={p.image} alt={p.name} className={`aspect-[4/5] w-full object-cover ${out ? "grayscale" : ""}`} /></div>
          <WishButton id={p.id} className="absolute right-4 top-4 h-12 w-12" />
        </div>
        <div>
          <div className="flex flex-wrap gap-2">{p.bestseller && <Badge tone="dark">Bestseller</Badge>}{p.isNew && <Badge tone="blue">New</Badge>}{times.map((t) => <Badge key={t}>{t === "am" ? <><Sun size={12} /> Morning</> : <><Moon size={12} /> Evening</>}</Badge>)}</div>
          <h1 className="mt-4 font-display text-5xl font-bold leading-[0.98] tracking-tight">{p.name}</h1>
          <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm text-soft hover:text-navy"><Stars value={r.rating} /> {r.rating} · {r.count} reviews</a>
          <p className="mt-5 text-lg leading-relaxed text-soft">{p.short}</p>

          {p.sizes.length > 1 && (
            <div className="mt-6">
              <p className="mb-2 text-sm font-semibold">Size</p>
              <div className="flex flex-wrap gap-2">{p.sizes.map(([s, pr]) => <button key={s} type="button" aria-pressed={chosen[0] === s} onClick={() => setSize(s)} className={`rounded-2xl border-2 px-4 py-2.5 text-left ${chosen[0] === s ? "border-navy bg-white" : "border-transparent bg-white shadow-card"}`}><b className="block">{s}</b><span className="text-sm text-soft">{money(pr)}</span></button>)}</div>
            </div>
          )}

          <div className="mt-6 space-y-2">
            <label className={`flex cursor-pointer items-center justify-between rounded-2xl border-2 bg-white p-4 ${!sub ? "border-navy" : "border-transparent shadow-card"}`}>
              <span className="flex items-center gap-3"><input type="radio" name="buy" checked={!sub} onChange={() => setSub(0)} className="accent-[#2B59C3]" /> One-time purchase</span><b>{money(chosen[1])}</b>
            </label>
            <label className={`block cursor-pointer rounded-2xl border-2 bg-white p-4 ${sub ? "border-navy" : "border-transparent shadow-card"}`}>
              <span className="flex items-center justify-between"><span className="flex items-center gap-3"><input type="radio" name="buy" checked={Boolean(sub)} onChange={() => setSub(6)} className="accent-[#2B59C3]" /> <span><Repeat size={15} className="mr-1 inline text-ocean" />Subscribe & save {SUB_DISCOUNT}%</span></span><b>{money(subPrice(chosen[1]))}</b></span>
              {Boolean(sub) && <select value={sub} onChange={(e) => setSub(Number(e.target.value))} aria-label="Delivery frequency" className="mt-3 h-10 w-full rounded-full border border-navy/15 bg-milk px-4 text-sm">{subFrequencies.map((f) => <option key={f.weeks} value={f.weeks}>{f.label}</option>)}</select>}
              <span className="mt-1 block pl-7 text-xs text-soft">Skip, pause or cancel any time.</span>
            </label>
          </div>

          {out ? (
            <p className="mt-6 rounded-2xl bg-shell p-4 font-semibold">Sold out. Back soon.</p>
          ) : (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <QtyStepper value={qty} onChange={setQty} max={Math.min(10, p.stock)} />
              <Button size="lg" className="flex-1" onClick={() => add(p, { size: chosen[0], qty, sub })}><ShoppingBag size={18} /> Add to bag · {money(unit * qty)}</Button>
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {times.map((t) => <button key={t} type="button" onClick={() => addToRoutine(t)} className="flex items-center gap-1.5 rounded-full bg-aqua/60 px-4 py-2 text-sm font-semibold hover:bg-aqua"><Plus size={14} /> Add to {t === "am" ? "morning" : "evening"} routine</button>)}
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm text-soft"><Truck size={15} /> Free delivery over {money(FREE_SHIPPING_OVER)} · earn {Math.floor(unit * qty)} Glow points{p.stock > 0 && p.stock <= 5 ? ` · only ${p.stock} left` : ""}</p>

          <div className="mt-10 border-t border-haze pt-6">
            <div className="flex gap-1" role="tablist">{[["about", "Details"], ["ingredients", "Ingredients"], ["how", "How to use"]].map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === k ? "bg-navy text-milk" : "hover:bg-navy/5"}`}>{l}</button>)}</div>
            <div className="mt-5">
              {tab === "about" && (
                <dl className="grid gap-4 sm:grid-cols-2">
                  <div><dt className="text-xs font-bold uppercase tracking-widest text-soft">Skin types</dt><dd className="mt-1">{p.skin.map((s) => skinTypes.find((x) => x.id === s)?.label).join(", ")}</dd></div>
                  <div><dt className="text-xs font-bold uppercase tracking-widest text-soft">Helps with</dt><dd className="mt-1">{p.concerns.map((c) => concerns.find((x) => x.id === c)?.label).join(", ")}</dd></div>
                  <div><dt className="text-xs font-bold uppercase tracking-widest text-soft">Routine step</dt><dd className="mt-1">{steps.find((s) => s.id === p.step)?.label}</dd></div>
                  <div><dt className="text-xs font-bold uppercase tracking-widest text-soft">Size</dt><dd className="mt-1">{chosen[0]}</dd></div>
                </dl>
              )}
              {tab === "ingredients" && (
                <div>
                  <ul className="flex flex-wrap gap-2">{p.ingredients.map((i) => <li key={i}><Link to={`/ingredients#${i}`} className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm shadow-card hover:bg-aqua"><FlaskConical size={14} className="text-ocean" /> {ingredient(i)?.name}</Link></li>)}</ul>
                  {avoid.length > 0 && <p className="mt-4 flex gap-2 rounded-2xl bg-[#FFE7C2] p-4 text-sm"><AlertTriangle size={17} className="shrink-0 text-[#C27A0E]" /> Don't layer in the same routine with: {avoid.map((a) => ingredient(a)?.name).join(", ")}.</p>}
                </div>
              )}
              {tab === "how" && <p className="text-lg">{p.how}</p>}
            </div>
          </div>

          {picks.length > 0 && (
            <div className="mt-10 rounded-[1.75rem] bg-shell p-6">
              <h2 className="font-display text-2xl font-semibold">Complete the routine</h2>
              <ul className="mt-4 space-y-3">
                {picks.map((x) => (
                  <li key={x.id} className="flex items-center gap-3">
                    <img src={x.image} alt="" className="h-14 w-12 rounded-lg object-cover" />
                    <Link to={`/p/${x.id}`} className="min-w-0 flex-1 leading-tight hover:text-ocean"><span className="block text-xs text-soft">{steps.find((s) => s.id === x.step)?.label}</span><b>{x.name}</b></Link>
                    <span className="text-sm">{money(x.sizes[0][1])}</span>
                    <button type="button" onClick={() => add(x, { quiet: true }) || toast(`${x.name} added`)} className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-milk hover:bg-ocean" aria-label={`Add ${x.name}`}><Plus size={16} /></button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <section id="reviews" className="mt-20 scroll-mt-28 grid gap-10 lg:grid-cols-[300px_1fr]">
        <div>
          <h2 className="font-display text-4xl font-bold">Reviews</h2>
          <p className="mt-3 flex items-center gap-3"><span className="font-display text-6xl font-bold">{r.rating}</span><span><Stars value={r.rating} size={16} /><span className="block text-sm text-soft">{r.count} reviews</span></span></p>
          <Button className="mt-6" onClick={() => setWriting(true)}>Write a review</Button>
          <p className="mt-2 text-xs text-soft">Earn 10 Glow points for every review.</p>
          {r.mine.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">{[0, 5, 4, 3, 2, 1].map((n) => <button key={n} type="button" aria-pressed={starFilter === n} onClick={() => setStarFilter(n)} className={`rounded-full px-3 py-1.5 text-sm ${starFilter === n ? "bg-navy text-milk" : "bg-white shadow-card"}`}>{n ? `${n} ★` : "All"}</button>)}</div>
          )}
        </div>
        <div>
          {reviews.length === 0 ? (
            <p className="rounded-[1.75rem] bg-white p-8 text-soft shadow-card">{r.mine.length ? "No reviews with that rating." : `Rated ${r.rating} by ${p.reviews} customers. Be the first to write a review here.`}</p>
          ) : (
            <ul className="space-y-4">
              {reviews.map((x) => (
                <li key={x.id} className="rounded-[1.75rem] bg-white p-6 shadow-card">
                  <div className="flex flex-wrap items-center justify-between gap-2"><Stars value={x.stars} size={15} /><span className="text-sm text-soft">{new Date(x.at).toLocaleDateString("en-GB")}</span></div>
                  {x.title && <p className="mt-2 font-semibold">{x.title}</p>}
                  <p className="mt-1">{x.text}</p>
                  <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-soft"><b className="text-navy">{x.name}</b>{x.skin && <span>· {skinTypes.find((s) => s.id === x.skin)?.label} skin</span>}{x.verified && <span className="flex items-center gap-1 text-mint"><Check size={13} /> Verified buyer</span>}
                    <button type="button" onClick={() => dispatch({ type: "review/helpful", id: x.id })} className="ml-auto flex items-center gap-1 rounded-full px-3 py-1 hover:bg-shell"><ThumbsUp size={13} /> Helpful ({x.helpful || 0})</button></p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {recent.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-3xl font-bold">Recently viewed</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">{recent.map((x) => <ProductCard key={x.id} p={x} />)}</div>
        </section>
      )}

      <Modal open={writing} onClose={() => setWriting(false)} label="Write a review">
        <form noValidate onSubmit={submitReview} className="space-y-4 p-6 sm:p-8">
          <h2 className="font-display text-3xl font-bold">Review {p.name}</h2>
          <div>
            <p className="mb-1.5 text-sm font-semibold">Your rating</p>
            <div className="flex gap-1" role="radiogroup" aria-label="Rating">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={rf.stars === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRf({ ...rf, stars: n })}><Star size={30} className={n <= rf.stars ? "fill-[#F5B83D] text-[#F5B83D]" : "text-haze"} /></button>)}</div>
            {rErr.stars && <p className="mt-1 text-sm text-[#C2413A]">{rErr.stars}</p>}
          </div>
          <Field label="Title (optional)" value={rf.title} onChange={(e) => setRf({ ...rf, title: e.target.value })} />
          <Field as="textarea" label="Your review" value={rf.text} onChange={(e) => setRf({ ...rf, text: e.target.value })} error={rErr.text} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" value={rf.name} onChange={(e) => setRf({ ...rf, name: e.target.value })} error={rErr.name} />
            <Field as="select" label="Skin type (optional)" value={rf.skin} onChange={(e) => setRf({ ...rf, skin: e.target.value })}><option value="">Prefer not to say</option>{skinTypes.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</Field>
          </div>
          <Button type="submit" className="w-full">Post review</Button>
        </form>
      </Modal>
    </div>
  );
}
