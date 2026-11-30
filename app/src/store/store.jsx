import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { defaultPromos, products } from "../data/shop";
import { code } from "../lib/utils";

/*
 * Cart, wishlist, routines, orders, subscriptions, reviews and Glow points,
 * persisted to localStorage. The store dashboard reads the same data, also
 * across tabs.
 */

const KEY = "glowly:v1";

const initial = () => ({
  cart: [],
  samples: [],
  wishlist: [],
  routine: { am: [], pm: [] },
  routines: [],
  orders: [],
  subscriptions: [],
  reviews: [],
  points: [], // { at, delta, reason }
  promos: defaultPromos,
  messages: [],
  subscribers: [],
  recent: [],
  edits: {}, // productId -> { price, stock }
  quiz: null,
  profile: {},
});

const load = () => {
  try {
    return { ...initial(), ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return initial();
  }
};

const AUTO = [0, 45, 150, 300]; // seconds: demo orders move along by themselves
const stamp = (status) => ({ status, at: Date.now() });

function reducer(s, a) {
  switch (a.type) {
    case "hydrate":
      return a.state;

    case "cart/add": {
      const found = s.cart.find((l) => l.key === a.line.key);
      return { ...s, cart: found ? s.cart.map((l) => (l.key === a.line.key ? { ...l, qty: Math.min(10, l.qty + a.line.qty) } : l)) : [...s.cart, a.line] };
    }
    case "cart/qty":
      return { ...s, cart: s.cart.map((l) => (l.key === a.key ? { ...l, qty: a.qty } : l)).filter((l) => l.qty > 0) };
    case "cart/remove":
      return { ...s, cart: s.cart.filter((l) => l.key !== a.key) };
    case "cart/sub":
      return { ...s, cart: s.cart.map((l) => (l.key === a.key ? { ...l, sub: a.sub, key: `${l.id}|${l.size}|${a.sub || 0}` } : l)) };
    case "samples":
      return { ...s, samples: a.samples };

    case "wish/toggle":
      return { ...s, wishlist: s.wishlist.includes(a.id) ? s.wishlist.filter((x) => x !== a.id) : [a.id, ...s.wishlist] };
    case "recent":
      return { ...s, recent: [a.id, ...s.recent.filter((x) => x !== a.id)].slice(0, 8) };

    case "routine/set":
      return { ...s, routine: a.routine };
    case "routine/save":
      return { ...s, routines: [a.saved, ...s.routines.filter((r) => r.id !== a.saved.id)] };
    case "routine/delete":
      return { ...s, routines: s.routines.filter((r) => r.id !== a.id) };
    case "quiz":
      return { ...s, quiz: a.quiz };

    case "order/place": {
      const edits = { ...s.edits };
      a.order.lines.forEach((l) => {
        const base = products.find((p) => p.id === l.id)?.stock ?? 0;
        const cur = edits[l.id]?.stock ?? base;
        edits[l.id] = { ...edits[l.id], stock: Math.max(0, cur - l.qty) };
      });
      const points = [
        ...(a.order.pointsUsed ? [{ at: Date.now(), delta: -a.order.pointsUsed, reason: `Redeemed on ${a.order.id}` }] : []),
        { at: Date.now(), delta: a.order.pointsEarned, reason: `Earned on ${a.order.id}` },
        ...s.points,
      ];
      return { ...s, cart: [], samples: [], orders: [a.order, ...s.orders], subscriptions: [...a.subs, ...s.subscriptions], edits, points, profile: { ...s.profile, ...a.profile } };
    }
    case "order/import":
      return { ...s, orders: [...s.orders, ...a.orders], subscriptions: [...s.subscriptions, ...(a.subs || [])], reviews: [...s.reviews, ...(a.reviews || [])], messages: [...s.messages, ...(a.messages || [])] };
    case "order/status":
      return { ...s, orders: s.orders.map((o) => (o.id === a.id ? { ...o, status: a.status, auto: false, history: [...o.history, stamp(a.status)] } : o)) };
    case "order/tick": {
      let changed = false;
      const orders = s.orders.map((o) => {
        if (!o.auto || ["delivered", "collected", "cancelled"].includes(o.status)) return o;
        const flow = o.shipping === "pickup" ? ["placed", "packed", "ready", "collected"] : ["placed", "packed", "shipped", "delivered"];
        const t = (Date.now() - o.placedAt) / 1000;
        let i = 0;
        AUTO.forEach((sec, n) => t >= sec && (i = n));
        if (o.shipping === "pickup") i = Math.min(i, 2); // collection needs the customer
        if (flow[i] === o.status || flow.indexOf(o.status) > i) return o;
        changed = true;
        return { ...o, status: flow[i], history: [...o.history, stamp(flow[i])] };
      });
      return changed ? { ...s, orders } : s;
    }

    case "sub/update":
      return { ...s, subscriptions: s.subscriptions.map((x) => (x.id === a.id ? { ...x, ...a.patch } : x)) };

    case "review/add":
      return { ...s, reviews: [a.review, ...s.reviews] };
    case "review/toggle":
      return { ...s, reviews: s.reviews.map((r) => (r.id === a.id ? { ...r, hidden: !r.hidden } : r)) };
    case "review/helpful":
      return { ...s, reviews: s.reviews.map((r) => (r.id === a.id ? { ...r, helpful: (r.helpful || 0) + 1 } : r)) };

    case "points/add":
      return { ...s, points: [{ at: Date.now(), delta: a.delta, reason: a.reason }, ...s.points] };

    case "promo/add":
      return { ...s, promos: [a.promo, ...s.promos.filter((p) => p.code !== a.promo.code)] };
    case "promo/toggle":
      return { ...s, promos: s.promos.map((p) => (p.code === a.code ? { ...p, active: !p.active } : p)) };

    case "message":
      return { ...s, messages: [a.message, ...s.messages] };
    case "message/done":
      return { ...s, messages: s.messages.map((m) => (m.id === a.id ? { ...m, done: !m.done } : m)) };
    case "subscribe":
      return s.subscribers.includes(a.email) ? s : { ...s, subscribers: [a.email, ...s.subscribers] };

    case "edit":
      return { ...s, edits: { ...s.edits, [a.id]: { ...s.edits[a.id], ...a.patch } } };
    case "profile":
      return { ...s, profile: { ...s.profile, ...a.profile } };
    case "reset":
      return initial();
    default:
      return s;
  }
}

const Ctx = createContext(null);
const ToastCtx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const skip = useRef(false);
  useEffect(() => {
    if (skip.current) {
      skip.current = false;
      return;
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full: keep working in memory */
    }
  }, [state]);
  useEffect(() => {
    const on = (e) => {
      if (e.key !== KEY) return;
      skip.current = true;
      dispatch({ type: "hydrate", state: load() });
    };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, []);
  useEffect(() => {
    dispatch({ type: "order/tick" });
    const id = setInterval(() => dispatch({ type: "order/tick" }), 5000);
    return () => clearInterval(id);
  }, []);

  // Live catalogue with the store's price and stock edits.
  const catalog = useMemo(
    () =>
      products.map((p) => {
        const e = state.edits[p.id] || {};
        const delta = e.price != null ? e.price - p.price : 0;
        return { ...p, price: p.price + delta, sizes: p.sizes.map(([l, v]) => [l, Math.max(0, Math.round((v + delta) * 100) / 100)]), stock: e.stock ?? p.stock };
      }),
    [state.edits]
  );
  const balance = useMemo(() => state.points.reduce((s, p) => s + p.delta, 0), [state.points]);
  const value = useMemo(() => ({ state, dispatch, catalog, balance }), [state, catalog, balance]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
export const newRef = (p = "") => `${p}${code(6)}`;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, tone = "default") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[95] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className={`animate-fade-in rounded-full px-5 py-3 text-sm shadow-lift ${t.tone === "error" ? "bg-[#C2413A] text-white" : "bg-navy text-milk"}`}>{t.message}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);
