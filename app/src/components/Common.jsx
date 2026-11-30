import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, Menu as MenuIcon, X, Trash2, Truck, Star, Heart, User, Search, ArrowRight, Gift, Repeat, FlaskConical, Check } from "lucide-react";
import { Button, Drawer, Empty, QtyStepper } from "./ui";
import { useStore, useToast } from "../store/store";
import { FREE_SHIPPING_OVER, SAMPLES_OVER, SUB_DISCOUNT, categories, ingredients, samples, store, subFrequencies } from "../data/shop";
import { cartLines, lineKey, money, ratingFor, round2, validators } from "../lib/utils";

export function Logo({ light }) {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="Glowly home">
      <svg viewBox="0 0 64 64" className="h-8 w-8 shrink-0" aria-hidden="true"><rect width="64" height="64" rx="18" fill={light ? "#C4EEF4" : "#2B59C3"} /><circle cx="32" cy="34" r="14" fill={light ? "#2B59C3" : "#C4EEF4"} /><path d="M32 6l3.2 9.8L45 19l-9.8 3.2L32 32l-3.2-9.8L19 19l9.8-3.2z" fill="#F7D3D7" /></svg>
      <span className={`font-display text-[26px] font-bold tracking-tight ${light ? "text-milk" : "text-navy"}`}>glowly<span className="text-ocean">.</span></span>
    </Link>
  );
}

export function Stars({ value, size = 13 }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={size} className={n <= Math.round(value) ? "fill-[#F5B83D] text-[#F5B83D]" : "text-haze"} />)}
    </span>
  );
}

export function WishButton({ id, className = "" }) {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const on = state.wishlist.includes(id);
  return (
    <button type="button" aria-pressed={on} aria-label={on ? "Remove from wishlist" : "Add to wishlist"} onClick={(e) => { e.preventDefault(); dispatch({ type: "wish/toggle", id }); toast(on ? "Removed from wishlist" : "Saved to wishlist"); }}
      className={`flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-card transition hover:scale-110 ${className}`}>
      <Heart size={17} className={on ? "fill-[#E2557B] text-[#E2557B]" : "text-navy"} />
    </button>
  );
}

export const openBag = () => window.dispatchEvent(new Event("glowly:bag"));

export function useAddToBag() {
  const { dispatch } = useStore();
  const toast = useToast();
  return (p, { size, qty = 1, sub = 0, quiet } = {}) => {
    const s = size || p.sizes[0][0];
    dispatch({ type: "cart/add", line: { key: lineKey(p.id, s, sub), id: p.id, size: s, qty, sub } });
    if (!quiet) {
      toast(`${p.name} added to your bag`);
      openBag();
    }
  };
}

export function ProductCard({ p }) {
  const { state } = useStore();
  const add = useAddToBag();
  const r = ratingFor(p, state.reviews);
  const out = p.stock <= 0;
  return (
    <article className="group relative flex flex-col">
      <Link to={`/p/${p.id}`} className="relative block overflow-hidden rounded-[1.75rem] bg-shell">
        <img src={p.image} alt={p.name} loading="lazy" className={`aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-105 ${out ? "opacity-60 grayscale" : ""}`} />
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {p.bestseller && <span className="rounded-full bg-navy px-3 py-1 text-xs font-semibold text-milk">Bestseller</span>}
          {p.isNew && <span className="rounded-full bg-aqua px-3 py-1 text-xs font-semibold text-navy">New</span>}
          {!out && p.stock <= 5 && <span className="rounded-full bg-blush px-3 py-1 text-xs font-semibold text-navy">Only {p.stock} left</span>}
        </div>
        {out && <span className="absolute inset-x-3 bottom-3 rounded-full bg-navy/85 py-2 text-center text-sm text-milk">Sold out</span>}
      </Link>
      <WishButton id={p.id} className="absolute right-3 top-3" />
      <div className="mt-3 flex flex-1 flex-col">
        <p className="text-xs font-semibold uppercase tracking-widest text-soft">{categories.find((c) => c.id === p.cat)?.label}</p>
        <Link to={`/p/${p.id}`} className="mt-1 font-display text-lg font-semibold leading-tight hover:text-ocean">{p.name}</Link>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-soft"><Stars value={r.rating} /> {r.count}</p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="font-display text-xl font-semibold">{money(p.sizes[0][1])}</span>
          <button type="button" disabled={out} onClick={() => add(p)} className="flex h-10 items-center gap-1.5 rounded-full bg-navy px-4 text-sm font-semibold text-milk transition hover:bg-ocean disabled:opacity-40" aria-label={`Add ${p.name} to bag`}>
            <ShoppingBag size={15} /> Add
          </button>
        </div>
      </div>
    </article>
  );
}

/* ---------- bag ---------- */

export function CartDrawer({ open, onClose }) {
  const { state, dispatch, catalog } = useStore();
  const navigate = useNavigate();
  const lines = cartLines(state.cart, catalog);
  const subtotal = round2(lines.reduce((s, l) => s + l.total, 0));
  const go = (to) => { onClose(); navigate(to); };
  const sampleOk = subtotal >= SAMPLES_OVER;
  const toggleSample = (id) => dispatch({ type: "samples", samples: state.samples.includes(id) ? state.samples.filter((x) => x !== id) : state.samples.length < 2 ? [...state.samples, id] : state.samples });
  return (
    <Drawer open={open} onClose={onClose} label="Your bag">
      <div className="flex items-center justify-between border-b border-haze px-6 py-5">
        <h2 className="font-display text-3xl font-semibold">Your bag</h2>
        <button type="button" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-navy/5" aria-label="Close"><X /></button>
      </div>
      {lines.length === 0 ? (
        <div className="flex flex-1 items-center p-6"><Empty icon={ShoppingBag} title="Your bag is empty" text="Not sure where to start? Build a routine in two minutes." action={<div className="flex flex-wrap justify-center gap-2"><Button onClick={() => go("/shop")}>Shop</Button><Button variant="outline" onClick={() => go("/routine")}>Routine builder</Button></div>} /></div>
      ) : (
        <>
          <div className="border-b border-haze px-6 py-4">
            <p className="flex items-center gap-2 text-sm"><Truck size={15} className="text-ocean" /> {subtotal >= FREE_SHIPPING_OVER ? <b>Free standard delivery unlocked</b> : <>Add <b>{money(FREE_SHIPPING_OVER - subtotal)}</b> for free delivery</>}</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-haze"><div className="h-full rounded-full bg-ocean transition-all" style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_OVER) * 100)}%` }} /></div>
          </div>
          <ul className="flex-1 divide-y divide-haze overflow-y-auto px-6">
            {lines.map((l) => (
              <li key={l.key} className="flex gap-4 py-5">
                <img src={l.product.image} alt="" className="h-24 w-20 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2"><p className="font-semibold leading-tight">{l.product.name}</p><p className="tabular-nums">{money(l.total)}</p></div>
                  <p className="text-sm text-soft">{l.size}</p>
                  <select value={l.sub || 0} onChange={(e) => dispatch({ type: "cart/sub", key: l.key, sub: Number(e.target.value) })} aria-label={`Delivery for ${l.product.name}`} className="mt-1.5 h-8 max-w-full rounded-full border border-navy/15 bg-white px-3 text-xs">
                    <option value={0}>One-time purchase</option>
                    {subFrequencies.map((f) => <option key={f.weeks} value={f.weeks}>Subscribe −{SUB_DISCOUNT}% · {f.label.toLowerCase()}</option>)}
                  </select>
                  <div className="mt-2 flex items-center justify-between">
                    <QtyStepper size="sm" min={0} max={10} value={l.qty} onChange={(qty) => dispatch({ type: "cart/qty", key: l.key, qty })} />
                    <button type="button" onClick={() => dispatch({ type: "cart/remove", key: l.key })} className="flex items-center gap-1 text-sm text-soft hover:text-[#C2413A]"><Trash2 size={14} /> Remove</button>
                  </div>
                </div>
              </li>
            ))}
            <li className="py-5">
              <p className="flex items-center gap-2 text-sm font-semibold"><Gift size={16} className="text-ocean" /> {sampleOk ? `Pick 2 free samples (${state.samples.length}/2)` : `Free samples unlock at ${money(SAMPLES_OVER)}`}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {samples.map((s) => {
                  const on = state.samples.includes(s.id);
                  return <button key={s.id} type="button" disabled={!sampleOk || (!on && state.samples.length >= 2)} aria-pressed={on} onClick={() => toggleSample(s.id)} className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs transition disabled:opacity-40 ${on ? "bg-ocean text-white" : "bg-shell"}`}>{on && <Check size={12} />}{s.name}</button>;
                })}
              </div>
            </li>
          </ul>
          <div className="border-t border-haze bg-white px-6 py-5">
            <div className="flex items-baseline justify-between"><span className="text-soft">Subtotal</span><span className="font-display text-3xl font-semibold">{money(subtotal)}</span></div>
            <p className="mt-1 text-xs text-soft">Earn {Math.floor(subtotal)} Glow points with this order</p>
            <Button className="mt-4 w-full" size="lg" onClick={() => go("/checkout")}>Checkout <ArrowRight size={18} /></Button>
          </div>
        </>
      )}
    </Drawer>
  );
}

/* ---------- search ---------- */

function SearchOverlay({ open, onClose }) {
  const { catalog } = useStore();
  const [q, setQ] = useState("");
  const ref = useRef(null);
  useEffect(() => {
    if (open) setTimeout(() => ref.current?.focus(), 50);
    else setQ("");
  }, [open]);
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  const t = q.trim().toLowerCase();
  const prods = t ? catalog.filter((p) => `${p.name} ${p.cat} ${p.ingredients.join(" ")} ${p.concerns.join(" ")}`.toLowerCase().includes(t)).slice(0, 6) : [];
  const ings = t ? ingredients.filter((i) => `${i.name} ${i.type}`.toLowerCase().includes(t)).slice(0, 4) : [];
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[75] bg-navy/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label="Search" initial={{ y: -30 }} animate={{ y: 0 }} exit={{ y: -30 }} className="bg-milk shadow-lift" onClick={(e) => e.stopPropagation()}>
            <div className="container-x py-6">
              <div className="flex items-center gap-3 border-b-2 border-navy pb-3">
                <Search className="text-soft" />
                <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products, ingredients or concerns" aria-label="Search" className="min-w-0 flex-1 bg-transparent font-display text-2xl outline-none placeholder:text-soft/60" />
                <button type="button" onClick={onClose} aria-label="Close search" className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-navy/5"><X /></button>
              </div>
              {t && (
                <div className="mt-6 grid gap-8 pb-4 md:grid-cols-[2fr_1fr]">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-soft">Products</p>
                    {prods.length ? <ul className="mt-3 grid gap-2 sm:grid-cols-2">{prods.map((p) => <li key={p.id}><Link to={`/p/${p.id}`} onClick={onClose} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-shell"><img src={p.image} alt="" className="h-14 w-12 rounded-lg object-cover" /><span className="min-w-0 flex-1"><b className="block truncate">{p.name}</b><span className="text-sm text-soft">{money(p.sizes[0][1])}</span></span></Link></li>)}</ul> : <p className="mt-3 text-soft">No products match “{q}”.</p>}
                    <Link to={`/shop?q=${encodeURIComponent(q)}`} onClick={onClose} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-ocean">See all results <ArrowRight size={14} /></Link>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-soft">Ingredients</p>
                    <ul className="mt-3 space-y-1">{ings.map((i) => <li key={i.id}><Link to={`/ingredients#${i.id}`} onClick={onClose} className="flex items-center gap-2 rounded-xl p-2 hover:bg-shell"><FlaskConical size={15} className="text-ocean" /> {i.name}</Link></li>)}{!ings.length && <li className="text-sm text-soft">None</li>}</ul>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- chrome ---------- */

const links = [
  { to: "/shop", label: "Shop" },
  { to: "/routine", label: "Routine builder" },
  { to: "/quiz", label: "Skin quiz" },
  { to: "/ingredients", label: "Ingredients" },
  { to: "/contact", label: "Help" },
];

const notes = [`Free delivery over ${money(FREE_SHIPPING_OVER)}`, `Subscribe & save ${SUB_DISCOUNT}%`, `2 free samples over ${money(SAMPLES_OVER)}`, "Earn Glow points on every order", "Cruelty-free, always"];

export function Navbar({ onCart }) {
  const { state } = useStore();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const count = state.cart.reduce((s, l) => s + l.qty, 0);
  useEffect(() => { setOpen(false); setSearch(false); }, [pathname]);
  return (
    <>
      <div className="overflow-hidden bg-navy py-2 text-xs font-semibold text-milk">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap">{[...notes, ...notes, ...notes, ...notes].map((n, i) => <span key={i} className="flex items-center gap-10">{n}<span className="text-aqua">✦</span></span>)}</div>
      </div>
      <header className="sticky top-0 z-50 border-b border-haze/80 bg-milk/90 backdrop-blur-xl">
        <div className="container-x flex h-[72px] items-center gap-4">
          <Logo />
          <nav className="ml-6 hidden items-center gap-1 lg:flex">
            {links.map((l) => <NavLink key={l.to} to={l.to} className={({ isActive }) => `rounded-full px-4 py-2 text-[15px] font-medium transition ${isActive ? "bg-aqua" : "hover:bg-navy/5"}`}>{l.label}</NavLink>)}
          </nav>
          <div className="ml-auto flex items-center gap-0.5">
            <button type="button" onClick={() => setSearch(true)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-navy/5" aria-label="Search"><Search size={20} /></button>
            <Link to="/account?tab=wishlist" className="relative hidden h-11 w-11 items-center justify-center rounded-full hover:bg-navy/5 sm:flex" aria-label={`Wishlist, ${state.wishlist.length} items`}><Heart size={20} />{state.wishlist.length > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-[#E2557B]" />}</Link>
            <Link to="/account" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-navy/5" aria-label="My account"><User size={20} /></Link>
            <button type="button" onClick={onCart} className="relative ml-1 flex h-11 items-center gap-2 rounded-full bg-navy px-4 text-sm font-semibold text-milk transition hover:bg-ocean" aria-label={`Bag, ${count} items`}>
              <ShoppingBag size={18} /> <span className="hidden sm:inline">Bag</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-aqua px-1 text-[11px] text-navy">{count}</span>
            </button>
            <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full lg:hidden" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="Menu">{open ? <X /> : <MenuIcon />}</button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden border-t border-haze lg:hidden">
              <div className="container-x flex flex-col py-3">
                {[...links, { to: "/account?tab=wishlist", label: "Wishlist" }, { to: "/account", label: "My account" }].map((l) => <Link key={l.to} to={l.to} className="border-b border-haze/70 py-4 font-display text-2xl font-semibold">{l.label}</Link>)}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
      <SearchOverlay open={search} onClose={() => setSearch(false)} />
    </>
  );
}

export function Footer() {
  const { dispatch } = useStore();
  const toast = useToast();
  const [email, setEmail] = useState("");
  return (
    <footer className="mt-24 bg-navy text-milk">
      <div className="container-x grid gap-10 py-14 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-milk/70">Clean, effective skincare and routines that make sense. Made for real skin, tested on people, never on animals.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (validators.email(email)) return toast("Enter a valid email", "error");
              dispatch({ type: "subscribe", email: email.trim().toLowerCase() });
              setEmail("");
              toast("You're in! Use WELCOME10 for 10% off.");
            }}
            className="mt-6 flex max-w-sm rounded-full border border-milk/20 p-1 focus-within:border-aqua"
            noValidate
          >
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email for 10% off" aria-label="Email address" className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none placeholder:text-milk/40" />
            <button type="submit" className="rounded-full bg-aqua px-5 py-2.5 text-sm font-semibold text-navy">Join</button>
          </form>
        </div>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.25em] text-aqua">Shop</h3>
          <ul className="mt-4 space-y-2 text-sm text-milk/75">{categories.slice(0, 6).map((c) => <li key={c.id}><Link to={`/shop?cat=${c.id}`} className="hover:text-milk">{c.label}</Link></li>)}</ul>
        </div>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.25em] text-aqua">Tools</h3>
          <ul className="mt-4 space-y-2 text-sm text-milk/75">{[["/routine", "Routine builder"], ["/quiz", "Skin quiz"], ["/ingredients", "Ingredient glossary"], ["/account", "My account"], ["/account?tab=subs", <span key="s" className="inline-flex items-center gap-1"><Repeat size={13} /> Subscriptions</span>]].map(([to, l]) => <li key={to}><Link to={to} className="hover:text-milk">{l}</Link></li>)}</ul>
        </div>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.25em] text-aqua">Help</h3>
          <ul className="mt-4 space-y-2 text-sm text-milk/75">
            <li><Link to="/contact" className="hover:text-milk">FAQ & contact</Link></li>
            <li><a href={`mailto:${store.email}`} className="hover:text-milk">{store.email}</a></li>
            <li>{store.address}</li>
            <li><Link to="/admin" className="hover:text-milk">Store login</Link></li>
          </ul>
        </div>
      </div>
      <div className="container-x flex flex-col gap-2 border-t border-milk/10 py-6 text-xs text-milk/45 sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} Glowly. A portfolio project by Albina Demaj.</p>
        <p>Demo shop: orders and payments are simulated · Photos from Pexels</p>
      </div>
    </footer>
  );
}
