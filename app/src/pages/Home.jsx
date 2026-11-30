import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, AlertTriangle, Sun, Moon, Repeat, Gift, Award, FlaskConical, Leaf, Rabbit, Droplets, Check, Star } from "lucide-react";
import { Button, Reveal, SectionTitle } from "../components/ui";
import { ProductCard, Stars } from "../components/Common";
import { useStore } from "../store/store";
import { SUB_DISCOUNT, categories, concerns, ingredients } from "../data/shop";

const ease = [0.22, 1, 0.36, 1];
const tones = ["bg-aqua", "bg-blush", "bg-butter", "bg-[#DCE6FF]", "bg-[#D9F2E6]", "bg-[#FBE3D3]", "bg-[#ECE3F7]"];
const reviews = [
  { name: "Arbresha K.", text: "The routine builder told me my retinol and AHA toner were fighting. Alternating them fixed my irritation in a week.", product: "Retinol 0.3% Night Serum" },
  { name: "Dren M.", text: "Finally an SPF that doesn't leave me white or shiny. I'm on my third bottle with subscribe & save.", product: "Invisible Shield SPF 50" },
  { name: "Leart B.", text: "Niacinamide + Aqua Gel Cream changed my oily T-zone. Fast delivery to Prizren too.", product: "Niacinamide 10% Booster" },
];

export default function Home() {
  const { catalog } = useStore();
  const [tab, setTab] = useState("best");
  const tabs = [["best", "Bestsellers"], ["new", "New in"], ["serum", "Serums"], ["moisturiser", "Moisturisers"]];
  const list = catalog.filter((p) => (tab === "best" ? p.bestseller : tab === "new" ? p.isNew : p.cat === tab)).slice(0, 8);
  const spotlight = ["niacinamide", "retinol", "hyaluronic"].map((id) => ingredients.find((i) => i.id === id));

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-aqua/60 blur-3xl" />
        <div className="absolute -right-20 top-40 h-[420px] w-[420px] rounded-full bg-blush/70 blur-3xl" />
        <div className="container-x relative grid items-center gap-12 pb-20 pt-12 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
          <div>
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-card">
              <Stars value={4.8} /> 4.8 · 12,400 happy faces
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.06, ease }} className="mt-6 font-display text-[clamp(3.2rem,7.6vw,7rem)] font-bold leading-[0.9] tracking-[-0.03em]">
              Skincare that <span className="relative inline-block text-ocean">finally<svg viewBox="0 0 200 20" className="absolute -bottom-2 left-0 w-full" aria-hidden="true"><path d="M2 14 Q 100 0 198 12" stroke="#F7D3D7" strokeWidth="7" fill="none" strokeLinecap="round" /></svg></span> makes sense.
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.14, ease }} className="mt-7 max-w-lg text-lg leading-relaxed text-soft">
              Effective formulas, honest ingredients and a routine builder that tells you what to use, when, and what never to mix.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2, ease }} className="mt-8 flex flex-wrap gap-3">
              <Button to="/shop" size="lg">Shop bestsellers <ArrowRight size={18} /></Button>
              <Button to="/routine" size="lg" variant="outline"><Sparkles size={18} /> Build my routine</Button>
            </motion.div>
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
              {[[Leaf, "Clean formulas"], [Rabbit, "Cruelty-free"], [FlaskConical, "Dermatologist tested"]].map(([I, l]) => <li key={l} className="flex items-center gap-2"><I size={17} className="text-mint" /> {l}</li>)}
            </ul>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.1, ease }} className="relative mx-auto w-full max-w-[520px]">
            <div className="overflow-hidden rounded-[3rem] bg-white shadow-lift"><img src="./images/hero.webp" alt="A blue serum bottle among white flowers" className="aspect-[4/5] w-full animate-kenburns object-cover" /></div>
            <Link to="/p/hydra-serum" className="absolute -left-4 bottom-10 flex animate-float items-center gap-3 rounded-2xl bg-white/95 p-3 pr-5 shadow-lift backdrop-blur sm:-left-10">
              <img src="./images/p2.webp" alt="" className="h-14 w-14 rounded-xl object-cover" />
              <span className="text-sm leading-tight"><span className="block text-soft">#1 bestseller</span><b>Hyaluronic Hydra Serum</b></span>
            </Link>
            <div className="absolute -right-3 top-10 flex h-28 w-28 rotate-12 flex-col items-center justify-center rounded-full bg-navy text-center text-milk shadow-lift sm:-right-8">
              <Droplets size={20} className="text-aqua" /><span className="font-display text-2xl font-bold">−{SUB_DISCOUNT}%</span><span className="text-[10px] uppercase tracking-widest">subscribe</span>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="container-x">
        <h2 className="font-display text-3xl font-semibold">Shop by concern</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {concerns.map((c, i) => (
            <Link key={c.id} to={`/shop?concern=${c.id}`} className={`group flex aspect-square flex-col justify-between rounded-[1.75rem] p-5 transition hover:-translate-y-1 hover:shadow-card ${tones[i]}`}>
              <span className="font-display text-xl font-semibold leading-tight">{c.label}</span>
              <span className="flex items-center gap-1 text-sm font-semibold">{catalog.filter((p) => p.concerns.includes(c.id)).length} products <ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-x py-20">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <SectionTitle eyebrow="The shelf" title="Loved by your skin" />
          <div className="flex flex-wrap gap-2" role="tablist">{tabs.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === k ? "bg-navy text-milk" : "bg-white shadow-card"}`}>{l}</button>)}</div>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        <div className="mt-10 text-center"><Button to="/shop" variant="outline">See all {catalog.length} products <ArrowRight size={16} /></Button></div>
      </section>

      {/* routine builder feature */}
      <section className="bg-navy py-20 text-milk lg:py-28">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2">
          <div>
            <SectionTitle light eyebrow="Routine builder" title="Your routine, checked by chemistry." intro="Drag products into morning and evening. Glowly puts them in the right layering order, flags actives that clash, and reminds you about SPF." />
            <ul className="mt-8 space-y-3">
              {["Conflict checks for retinol, acids and vitamin C", "Automatic thin-to-thick layering", "Save routines and add them to your bag in one click"].map((t) => <li key={t} className="flex gap-3"><Check className="shrink-0 text-aqua" size={20} /> {t}</li>)}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3"><Button to="/routine" variant="accent"><Sparkles size={16} /> Open the builder</Button><Button to="/quiz" variant="ghostLight">Or take the skin quiz</Button></div>
          </div>
          <Reveal>
            <div className="grid gap-4 sm:grid-cols-2">
              {[["Morning", Sun, ["cloud-cleanser", "vitamin-c", "aqua-gel", "spf50"]], ["Evening", Moon, ["cloud-cleanser", "aha-toner", "retinol", "night-cream"]]].map(([t, Icon, ids]) => (
                <div key={t} className="rounded-[1.75rem] bg-milk p-5 text-navy">
                  <p className="flex items-center gap-2 font-display text-xl font-semibold"><Icon size={18} className="text-ocean" /> {t}</p>
                  <ol className="mt-4 space-y-2">{ids.map((id, i) => { const p = catalog.find((x) => x.id === id); return <li key={id} className="flex items-center gap-3 rounded-xl bg-white p-2 shadow-card"><span className="w-4 text-center text-xs text-soft">{i + 1}</span><img src={p.image} alt="" className="h-10 w-10 rounded-lg object-cover" /><span className="text-sm font-semibold leading-tight">{p.name}</span></li>; })}</ol>
                </div>
              ))}
              <p className="flex gap-2 rounded-2xl bg-[#FFE7C2] p-4 text-sm text-navy sm:col-span-2"><AlertTriangle size={18} className="shrink-0 text-[#C27A0E]" /> Evening: retinol and exfoliating acids together can irritate. Use them on alternate nights.</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ingredients */}
      <section className="container-x py-20">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <SectionTitle eyebrow="Ingredient glossary" title="Know what you put on your face" intro="21 ingredients explained in plain words: what they do, who they're for, and what not to mix them with." />
          <Button to="/ingredients" variant="outline">Open the glossary <ArrowRight size={16} /></Button>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {spotlight.map((ing, i) => (
            <Link key={ing.id} to={`/ingredients#${ing.id}`} className={`group rounded-[1.75rem] p-7 transition hover:-translate-y-1 ${["bg-aqua", "bg-blush", "bg-butter"][i]}`}>
              <FlaskConical className="text-ocean" />
              <p className="mt-6 text-xs font-bold uppercase tracking-widest text-navy/60">{ing.type}</p>
              <p className="mt-1 font-display text-3xl font-semibold">{ing.name}</p>
              <p className="mt-3 text-navy/75">{ing.what}</p>
              <p className="mt-5 flex items-center gap-1 text-sm font-semibold">Products with {ing.name.toLowerCase()} <ArrowRight size={14} className="transition group-hover:translate-x-1" /></p>
            </Link>
          ))}
        </div>
      </section>

      {/* perks */}
      <section className="container-x">
        <div className="grid overflow-hidden rounded-[2.5rem] bg-shell md:grid-cols-3">
          {[[Repeat, "Subscribe & save", `${SUB_DISCOUNT}% off and automatic refills every 4–12 weeks. Skip or pause any time.`, "/shop"], [Award, "Glow points", "1 point per euro. 100 points are €5 off, no expiry, no catch.", "/account?tab=points"], [Gift, "Free samples", "Pick two minis with every order over €25 and try before you commit.", "/shop"]].map(([I, t, d, to], i) => (
            <Link key={t} to={to} className={`p-8 transition hover:bg-white sm:p-10 ${i ? "border-t border-haze md:border-l md:border-t-0" : ""}`}>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-ocean shadow-card"><I size={22} /></span>
              <p className="mt-5 font-display text-2xl font-semibold">{t}</p>
              <p className="mt-2 text-soft">{d}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* quiz + reviews */}
      <section className="container-x grid gap-6 py-20 lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col justify-between rounded-[2.5rem] bg-ocean p-8 text-white sm:p-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-aqua">4 questions</p>
            <h2 className="mt-3 font-display text-5xl font-bold leading-[0.95]">Not sure what your skin needs?</h2>
            <p className="mt-4 text-white/80">Answer four questions and get a complete morning and evening routine, already checked for conflicts.</p>
          </div>
          <Button to="/quiz" variant="light" size="lg" className="mt-8 self-start">Take the skin quiz <ArrowRight size={18} /></Button>
        </div>
        <div className="grid gap-4">
          {reviews.map((r) => (
            <figure key={r.name} className="rounded-[1.75rem] bg-white p-6 shadow-card">
              <div className="flex items-center gap-1">{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={15} className="fill-[#F5B83D] text-[#F5B83D]" />)}</div>
              <blockquote className="mt-3 text-lg leading-relaxed">“{r.text}”</blockquote>
              <figcaption className="mt-3 text-sm text-soft"><b className="text-navy">{r.name}</b> · Verified buyer · {r.product}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="container-x">
        <h2 className="sr-only">Categories</h2>
        <div className="flex flex-wrap justify-center gap-2">{categories.map((c) => <Link key={c.id} to={`/shop?cat=${c.id}`} className="rounded-full border border-navy/15 px-5 py-2.5 text-sm font-semibold transition hover:bg-navy hover:text-milk">{c.label}</Link>)}</div>
      </section>
    </>
  );
}
