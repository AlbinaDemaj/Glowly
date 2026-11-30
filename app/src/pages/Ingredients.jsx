import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Search, FlaskConical, Check, X, Lightbulb, ArrowRight } from "lucide-react";
import { Empty } from "../components/ui";
import { useStore } from "../store/store";
import { concerns, ingredients } from "../data/shop";
import { ingredient } from "../lib/utils";

export default function Ingredients() {
  const { catalog } = useStore();
  const { hash } = useLocation();
  const [q, setQ] = useState("");
  const [con, setCon] = useState("");
  const [flash, setFlash] = useState("");
  const list = useMemo(() => [...ingredients].sort((a, b) => a.name.localeCompare(b.name)).filter((i) => (!con || i.good.includes(con)) && `${i.name} ${i.type} ${i.what}`.toLowerCase().includes(q.toLowerCase())), [q, con]);
  useEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    setQ("");
    setCon("");
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" });
      setFlash(id);
      setTimeout(() => setFlash(""), 1800);
    }, 150);
  }, [hash]);
  const letters = [...new Set(list.map((i) => i.name[0].toUpperCase()))];

  return (
    <div className="container-x py-10">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-ocean">Ingredient glossary</p>
      <h1 className="mt-2 font-display text-5xl font-bold tracking-tight sm:text-6xl">What's in the bottle?</h1>
      <p className="mt-3 max-w-2xl text-lg text-soft">Every ingredient we use, explained without the jargon: what it does, who it's for, what it pairs with and what to keep apart.</p>
      <div className="sticky top-[72px] z-20 -mx-5 mt-8 flex flex-wrap items-center gap-2 bg-milk/95 px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-navy/15 bg-white px-4 sm:max-w-xs"><Search size={16} className="text-soft" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ingredients" aria-label="Search ingredients" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label>
        <select value={con} onChange={(e) => setCon(e.target.value)} aria-label="Good for" className="h-11 rounded-full border border-navy/15 bg-white px-4 text-sm"><option value="">Good for anything</option>{concerns.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
        <div className="hidden flex-wrap gap-1 md:flex">{letters.map((l) => <a key={l} href={`#/ingredients#${list.find((i) => i.name[0].toUpperCase() === l).id}`} className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold hover:bg-aqua">{l}</a>)}</div>
      </div>
      {list.length === 0 ? <div className="mt-8"><Empty icon={FlaskConical} title="No ingredients match" /></div> : (
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          {list.map((i) => {
            const prods = catalog.filter((p) => p.ingredients.includes(i.id));
            return (
              <article key={i.id} id={i.id} className={`scroll-mt-40 rounded-[2rem] bg-white p-6 shadow-card transition sm:p-7 ${flash === i.id ? "ring-4 ring-aqua" : ""}`}>
                <div className="flex items-start justify-between gap-3">
                  <div><p className="text-xs font-bold uppercase tracking-widest text-soft">{i.type}</p><h2 className="font-display text-3xl font-bold">{i.name}</h2></div>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-aqua text-ocean"><FlaskConical size={20} /></span>
                </div>
                <p className="mt-3 text-lg">{i.what}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">{i.good.map((g) => <span key={g} className="rounded-full bg-shell px-3 py-1 text-sm">{concerns.find((c) => c.id === g)?.label}</span>)}</div>
                <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div><dt className="flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-mint"><Check size={13} /> Pairs well with</dt><dd className="mt-1.5 flex flex-wrap gap-1.5">{i.pairs.map((x) => <a key={x} href={`#/ingredients#${x}`} className="rounded-full border border-mint/30 px-3 py-1 text-sm hover:bg-mint/10">{ingredient(x)?.name}</a>)}</dd></div>
                  <div><dt className="flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-[#C2413A]"><X size={13} /> Keep apart from</dt><dd className="mt-1.5 flex flex-wrap gap-1.5">{i.avoid.length ? i.avoid.map((x) => <a key={x} href={`#/ingredients#${x}`} className="rounded-full border border-[#C2413A]/30 px-3 py-1 text-sm hover:bg-[#C2413A]/10">{ingredient(x)?.name}</a>) : <span className="text-sm text-soft">Nothing, it's a team player</span>}</dd></div>
                </dl>
                <p className="mt-5 flex gap-2 rounded-2xl bg-butter/60 p-3 text-sm"><Lightbulb size={16} className="shrink-0 text-[#C27A0E]" /> {i.tip}</p>
                {prods.length > 0 && (
                  <div className="mt-5 flex items-center gap-3 border-t border-haze pt-4">
                    <div className="flex -space-x-2">{prods.slice(0, 5).map((p) => <Link key={p.id} to={`/p/${p.id}`} title={p.name}><img src={p.image} alt={p.name} className="h-10 w-10 rounded-full object-cover ring-2 ring-white" /></Link>)}</div>
                    <Link to={`/shop?ingredient=${i.id}`} className="ml-auto flex items-center gap-1 text-sm font-semibold text-ocean">{prods.length} product{prods.length > 1 ? "s" : ""} <ArrowRight size={14} /></Link>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
