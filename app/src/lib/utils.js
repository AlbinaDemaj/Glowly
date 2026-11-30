import { FREE_SHIPPING_OVER, POINT_VALUE, SUB_DISCOUNT, ingredients, products as baseProducts, shipping, steps } from "../data/shop";

export const money = (n) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n || 0);
export const round2 = (n) => Math.round(n * 100) / 100;
export const pad = (n) => String(n).padStart(2, "0");
export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (d, n) => {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
};
export const fmtDate = (d, o = { day: "numeric", month: "short", year: "numeric" }) => new Intl.DateTimeFormat("en-GB", o).format(new Date(d));
export const fmtDateTime = (d) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(d));

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const code = (n = 6) => Array.from({ length: n }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("");
export const byId = (list, id) => list.find((x) => x.id === id);
export const ingredient = (id) => byId(ingredients, id);

/* ---------- cart ---------- */

export const lineKey = (id, size, sub) => `${id}|${size}|${sub || 0}`;
export const subPrice = (p) => round2(p * (1 - SUB_DISCOUNT / 100));

/** Cart lines joined with the live catalogue (price edits, stock). */
export function cartLines(cart, catalog) {
  return cart
    .map((l) => {
      const p = byId(catalog, l.id);
      if (!p) return null;
      const size = p.sizes.find(([s]) => s === l.size) || p.sizes[0];
      const unit = l.sub ? subPrice(size[1]) : size[1];
      return { ...l, product: p, size: size[0], unit, total: round2(unit * l.qty) };
    })
    .filter(Boolean);
}

export function totals(lines, { shippingId = "standard", promo = null, points = 0, wrap = false } = {}) {
  const subtotal = round2(lines.reduce((s, l) => s + l.total, 0));
  const discount = promo ? round2((subtotal * promo.percent) / 100) : 0;
  const ship = shipping.find((s) => s.id === shippingId) || shipping[0];
  const after = subtotal - discount;
  const delivery = !lines.length || ship.id === "pickup" ? 0 : ship.id === "standard" && after >= FREE_SHIPPING_OVER ? 0 : ship.fee;
  const wrapFee = wrap ? 3 : 0;
  const pointsValue = Math.min(round2(points * POINT_VALUE), round2(after));
  const total = round2(Math.max(0, after + delivery + wrapFee - pointsValue));
  return { subtotal, discount, delivery, wrap: wrapFee, pointsValue, total };
}

/* ---------- orders ---------- */

export const ORDER_FLOW = { ship: ["placed", "packed", "shipped", "delivered"], pickup: ["placed", "packed", "ready", "collected"] };
export const ORDER_LABEL = { placed: "Order placed", packed: "Packed", shipped: "On its way", delivered: "Delivered", ready: "Ready to collect", collected: "Collected", cancelled: "Cancelled" };
export const flowFor = (o) => ORDER_FLOW[o.shipping === "pickup" ? "pickup" : "ship"];

/* ---------- reviews ---------- */

export function ratingFor(p, reviews) {
  const mine = reviews.filter((r) => r.productId === p.id && !r.hidden);
  const count = p.reviews + mine.length;
  const sum = p.rating * p.reviews + mine.reduce((s, r) => s + r.stars, 0);
  return { rating: Math.round((sum / count) * 10) / 10, count, mine };
}

/* ---------- routine builder ---------- */

export const stepIndex = (id) => steps.findIndex((s) => s.id === id);
export const sortByLayer = (ids, catalog = baseProducts) => [...ids].sort((a, b) => stepIndex(byId(catalog, a)?.step) - stepIndex(byId(catalog, b)?.step));

/**
 * Checks a routine for real-world problems: clashing actives, actives at the
 * wrong time of day, a missing SPF and layers in the wrong order.
 */
export function analyseRoutine(routine, catalog = baseProducts) {
  const issues = [];
  const tips = [];
  for (const time of ["am", "pm"]) {
    const list = routine[time].map((id) => byId(catalog, id)).filter(Boolean);
    const act = new Set(list.flatMap((p) => p.actives));
    const T = time === "am" ? "Morning" : "Evening";
    if (act.has("retinol") && (act.has("aha") || act.has("bha"))) issues.push({ level: "warn", time, text: `${T}: retinol and exfoliating acids together can irritate. Use them on alternate nights.` });
    if (act.has("vitamin-c") && (act.has("aha") || act.has("bha"))) issues.push({ level: "warn", time, text: `${T}: vitamin C with AHA/BHA can sting. Keep vitamin C in the morning and acids at night.` });
    if (act.has("vitamin-c") && act.has("retinol")) issues.push({ level: "warn", time, text: `${T}: vitamin C and retinol work best apart: C in the morning, retinol at night.` });
    if (act.has("aha") && act.has("bha") && time === "pm") issues.push({ level: "info", time, text: "Evening: two exfoliating acids in one routine is a lot. Alternate them." });
    list.filter((p) => p.time === "pm" && time === "am").forEach((p) => issues.push({ level: "warn", time, text: `${p.name} is a night product${p.actives.includes("retinol") ? ": retinol breaks down in sunlight" : ""}. Move it to the evening.` }));
    list.filter((p) => p.time === "am" && time === "pm").forEach((p) => issues.push({ level: "info", time, text: `${p.name} is made for the morning.` }));
    const order = list.map((p) => stepIndex(p.step));
    if (order.some((v, i) => i && v < order[i - 1])) issues.push({ level: "info", time, text: `${T}: layers are out of order. Apply thinnest to thickest.`, fix: time });
    if (list.filter((p) => p.step === "serum").length > 3) issues.push({ level: "info", time, text: `${T}: more than three serums rarely helps. Pick your two or three favourites.` });
    if (list.filter((p) => p.step === "cleanse").length > 2) issues.push({ level: "info", time, text: `${T}: one or two cleansers is plenty.` });
  }
  const am = routine.am.map((id) => byId(catalog, id)).filter(Boolean);
  const all = [...am, ...routine.pm.map((id) => byId(catalog, id)).filter(Boolean)];
  const sensitising = all.some((p) => p.actives.some((a) => ["retinol", "aha", "bha", "vitamin-c"].includes(a)));
  if (am.length && !am.some((p) => p.step === "spf")) issues.push({ level: sensitising ? "warn" : "info", time: "am", text: sensitising ? "Your actives make skin more sun-sensitive: finish every morning with SPF." : "Add an SPF as the last morning step." , add: "spf50" });
  if (all.length && !all.some((p) => p.step === "cleanse")) tips.push("Start each routine with a cleanser so actives can do their job.");
  if (all.length && !all.some((p) => p.step === "moisturise")) tips.push("A moisturiser seals in serums and keeps the barrier happy.");
  return { issues, tips, score: Math.max(0, 100 - issues.filter((i) => i.level === "warn").length * 20 - issues.filter((i) => i.level === "info").length * 7 - tips.length * 5) };
}

/* ---------- quiz ---------- */

export function quizRoutine(a, catalog = baseProducts) {
  const type = a.type || "normal";
  const sensitive = a.sensitive === "yes";
  const cons = a.concerns || [];
  const full = a.effort === "5";
  const fits = (p) => (p.skin.includes(type) || (sensitive && p.skin.includes("sensitive"))) && (!sensitive || !p.actives.some((x) => ["aha", "retinol"].includes(x)) || p.skin.includes("sensitive"));
  const score = (p) => p.concerns.filter((c) => cons.includes(c)).length * 3 + (p.skin.includes(type) ? 2 : 0) + (sensitive && p.skin.includes("sensitive") ? 2 : 0) + (p.bestseller ? 0.5 : 0) - (p.stock <= 0 ? 10 : 0);
  const best = (step, time, extra = () => true) =>
    catalog.filter((p) => p.step === step && p.cat !== "set" && fits(p) && extra(p) && (p.time === "both" || p.time === time)).sort((x, y) => score(y) - score(x))[0];
  const cleanser = best("cleanse", "am") || byId(catalog, "milk-cleanser");
  const moist = best("moisturise", "am") || byId(catalog, "barrier-lotion");
  const amSerum = best("serum", "am", (p) => !p.actives.includes("retinol"));
  const pmSerum = best("serum", "pm", (p) => p.id !== amSerum?.id && !p.actives.includes("vitamin-c")) || amSerum;
  const am = [cleanser, full && best("tone", "am", (p) => !p.actives.some((x) => x === "aha" || x === "bha")), amSerum, moist, byId(catalog, "spf50")].filter(Boolean).map((p) => p.id);
  const pm = [cleanser, full && best("tone", "pm", (p) => !(p.actives.some((x) => x === "aha" || x === "bha") && pmSerum?.actives.some((x) => ["retinol", "aha", "bha"].includes(x)))), pmSerum, full && best("eye", "pm"), best("moisturise", "pm") || moist].filter(Boolean).map((p) => p.id);
  const uniq = (l) => l.filter((x, i) => l.indexOf(x) === i);
  return { am: sortByLayer(uniq(am), catalog), pm: sortByLayer(uniq(pm), catalog), type, sensitive, concerns: cons };
}

/* ---------- validation ---------- */

export const validators = {
  required: (v) => (String(v ?? "").trim() ? "" : "This field is required."),
  name: (v) => (String(v || "").trim().length >= 2 ? "" : "Please enter your full name."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim()) ? "" : "Enter a valid email address."),
  phone: (v) => (/^\+?[\d\s().-]{8,20}$/.test(String(v || "").trim()) ? "" : "Enter a valid phone number."),
  card: (v) => {
    const d = String(v || "").replace(/\s+/g, "");
    if (!/^\d{13,19}$/.test(d)) return "Enter a valid card number.";
    let sum = 0;
    let dbl = false;
    for (let i = d.length - 1; i >= 0; i--) {
      let n = Number(d[i]);
      if (dbl && (n *= 2) > 9) n -= 9;
      sum += n;
      dbl = !dbl;
    }
    return sum % 10 === 0 ? "" : "That card number doesn't look right.";
  },
  expiry: (v) => {
    const m = String(v || "").match(/^(\d{2})\s*\/\s*(\d{2})$/);
    if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) return "Use MM/YY.";
    return new Date(2000 + Number(m[2]), Number(m[1]), 1) > new Date() ? "" : "This card has expired.";
  },
  cvc: (v) => (/^\d{3,4}$/.test(String(v || "")) ? "" : "3 or 4 digits."),
};

export const validate = (values, rules) => {
  const errors = {};
  for (const [field, fns] of Object.entries(rules)) {
    for (const fn of [].concat(fns)) {
      const msg = fn(values[field], values);
      if (msg) {
        errors[field] = msg;
        break;
      }
    }
  }
  return errors;
};

export const cardMask = (k, v) => {
  if (k === "card") return v.replace(/\D/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
  if (k === "expiry") return v.replace(/\D/g, "").slice(0, 4).replace(/^(\d{2})(\d)/, "$1/$2");
  if (k === "cvc") return v.replace(/\D/g, "").slice(0, 4);
  return v;
};
