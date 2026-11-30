import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button, Empty } from "../components/ui";
import { ProductCard } from "../components/Common";
import { useStore } from "../store/store";
import { categories, concerns, ingredients, skinTypes } from "../data/shop";
import { ratingFor } from "../lib/utils";

const sorts = { featured: "Featured", rating: "Top rated", "price-asc": "Price: low to high", "price-desc": "Price: high to low", new: "Newest" };

function Group({ title, children }) {
  return (
    <fieldset className="border-b border-haze pb-5">
      <legend className="mb-3 text-xs font-bold uppercase tracking-widest text-soft">{title}</legend>
      <div className="space-y-1.5">{children}</div>
    </fieldset>
  );
}

export default function Shop() {
  const { state, catalog } = useStore();
  const [params, setParams] = useSearchParams();
  const [panel, setPanel] = useState(false);
  const get = (k) => (params.get(k) ? params.get(k).split(",") : []);
  const cats = get("cat");
  const skins = get("skin");
  const cons = get("concern");
  const ing = params.get("ingredient") || "";
  const q = params.get("q") || "";
  const max = Number(params.get("max") || 40);
  const inStock = params.get("stock") === "1";
  const sort = params.get("sort") || "featured";
  const set = (k, v) => {
    const p = new URLSearchParams(params);
    if (v == null || v === "" || (Array.isArray(v) && !v.length)) p.delete(k);
    else p.set(k, Array.isArray(v) ? v.join(",") : v);
    setParams(p, { replace: true });
  };
  const toggle = (k, list, id) => set(k, list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    let l = catalog.filter((p) =>
      (!cats.length || cats.includes(p.cat)) &&
      (!skins.length || skins.some((s) => p.skin.includes(s))) &&
      (!cons.length || cons.some((c) => p.concerns.includes(c))) &&
      (!ing || p.ingredients.includes(ing)) &&
      p.sizes[0][1] <= max &&
      (!inStock || p.stock > 0) &&
      (!t || `${p.name} ${p.short} ${p.ingredients.join(" ")}`.toLowerCase().includes(t))
    );
    const r = (p) => ratingFor(p, state.reviews).rating;
    if (sort === "rating") l = [...l].sort((a, b) => r(b) - r(a));
    if (sort === "price-asc") l = [...l].sort((a, b) => a.sizes[0][1] - b.sizes[0][1]);
    if (sort === "price-desc") l = [...l].sort((a, b) => b.sizes[0][1] - a.sizes[0][1]);
    if (sort === "new") l = [...l].sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
    if (sort === "featured") l = [...l].sort((a, b) => Number(Boolean(b.bestseller)) - Number(Boolean(a.bestseller)));
    return l;
  }, [catalog, state.reviews, params]); // eslint-disable-line react-hooks/exhaustive-deps
  const active = cats.length + skins.length + cons.length + (ing ? 1 : 0) + (max < 40 ? 1 : 0) + (inStock ? 1 : 0) + (q ? 1 : 0);
  const title = cats.length === 1 ? categories.find((c) => c.id === cats[0])?.label : cons.length === 1 ? `For ${concerns.find((c) => c.id === cons[0])?.label.toLowerCase()}` : "All skincare";

  const filters = (
    <div className="space-y-5">
      <Group title="Category">{categories.map((c) => <label key={c.id} className="flex cursor-pointer items-center justify-between gap-2 text-[15px]"><span className="flex items-center gap-2"><input type="checkbox" checked={cats.includes(c.id)} onChange={() => toggle("cat", cats, c.id)} className="h-4 w-4 accent-[#2B59C3]" /> {c.label}</span><span className="text-xs text-soft">{catalog.filter((p) => p.cat === c.id).length}</span></label>)}</Group>
      <Group title="Skin type"><div className="flex flex-wrap gap-2">{skinTypes.map((s) => <button key={s.id} type="button" aria-pressed={skins.includes(s.id)} onClick={() => toggle("skin", skins, s.id)} className={`rounded-full px-3 py-1.5 text-sm ${skins.includes(s.id) ? "bg-navy text-milk" : "bg-white shadow-card"}`}>{s.label}</button>)}</div></Group>
      <Group title="Concern"><div className="flex flex-wrap gap-2">{concerns.map((c) => <button key={c.id} type="button" aria-pressed={cons.includes(c.id)} onClick={() => toggle("concern", cons, c.id)} className={`rounded-full px-3 py-1.5 text-sm ${cons.includes(c.id) ? "bg-navy text-milk" : "bg-white shadow-card"}`}>{c.label}</button>)}</div></Group>
      <Group title={`Max price: €${max}`}><input type="range" min={10} max={40} step={1} value={max} onChange={(e) => set("max", e.target.value === "40" ? "" : e.target.value)} aria-label="Maximum price" className="w-full accent-[#2B59C3]" /></Group>
      <Group title="Key ingredient">
        <select value={ing} onChange={(e) => set("ingredient", e.target.value)} aria-label="Key ingredient" className="h-11 w-full rounded-full border border-navy/15 bg-white px-4 text-sm"><option value="">Any ingredient</option>{ingredients.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}</select>
      </Group>
      <label className="flex items-center gap-2 text-[15px]"><input type="checkbox" checked={inStock} onChange={(e) => set("stock", e.target.checked ? "1" : "")} className="h-4 w-4 accent-[#2B59C3]" /> In stock only</label>
    </div>
  );

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-bold tracking-tight sm:text-6xl">{title}</h1>
          <p className="mt-2 text-soft">{list.length} product{list.length === 1 ? "" : "s"}{ing ? ` with ${ingredients.find((i) => i.id === ing)?.name.toLowerCase()}` : ""}</p>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-navy/15 bg-white px-4 sm:w-64 sm:flex-none"><Search size={16} className="text-soft" /><input value={q} onChange={(e) => set("q", e.target.value)} placeholder="Search" aria-label="Search products" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label>
          <select value={sort} onChange={(e) => set("sort", e.target.value === "featured" ? "" : e.target.value)} aria-label="Sort" className="h-11 rounded-full border border-navy/15 bg-white px-4 text-sm">{Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <button type="button" onClick={() => setPanel(true)} className="flex h-11 items-center gap-2 rounded-full bg-navy px-4 text-sm font-semibold text-milk lg:hidden"><SlidersHorizontal size={16} /> Filters {active > 0 && `(${active})`}</button>
        </div>
      </div>
      {active > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {[...cats.map((c) => ["cat", cats, c, categories.find((x) => x.id === c)?.label]), ...skins.map((c) => ["skin", skins, c, skinTypes.find((x) => x.id === c)?.label]), ...cons.map((c) => ["concern", cons, c, concerns.find((x) => x.id === c)?.label])].map(([k, l, id, lab]) => <button key={k + id} type="button" onClick={() => toggle(k, l, id)} className="flex items-center gap-1 rounded-full bg-aqua px-3 py-1.5 text-sm">{lab} <X size={13} /></button>)}
          <button type="button" onClick={() => setParams({}, { replace: true })} className="text-sm font-semibold text-ocean">Clear all</button>
        </div>
      )}
      <div className="mt-8 grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">{filters}</aside>
        <div>
          {list.length ? (
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          ) : (
            <Empty icon={Search} title="Nothing matches" text="Try removing a filter." action={<Button variant="outline" onClick={() => setParams({}, { replace: true })}>Clear filters</Button>} />
          )}
        </div>
      </div>
      {panel && (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-navy/50" onClick={() => setPanel(false)} />
          <div className="absolute inset-y-0 left-0 w-[86%] max-w-sm overflow-y-auto bg-milk p-6">
            <div className="mb-5 flex items-center justify-between"><h2 className="font-display text-2xl font-semibold">Filters</h2><button type="button" onClick={() => setPanel(false)} aria-label="Close filters"><X /></button></div>
            {filters}
            <Button className="mt-6 w-full" onClick={() => setPanel(false)}>Show {list.length} products</Button>
          </div>
        </div>
      )}
    </div>
  );
}
