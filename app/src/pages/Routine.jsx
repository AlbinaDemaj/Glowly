import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Reorder } from "framer-motion";
import { Sun, Moon, GripVertical, X, ArrowUp, ArrowDown, ArrowLeftRight, AlertTriangle, Info, Sparkles, ShoppingBag, Save, Wand2, Trash2, Search, Plus, CalendarDays, Lightbulb } from "lucide-react";
import { Button, Empty, Field, Modal } from "../components/ui";
import { openBag } from "../components/Common";
import { useStore, useToast, newRef } from "../store/store";
import { steps } from "../data/shop";
import { analyseRoutine, byId, fmtDate, lineKey, money, round2, sortByLayer } from "../lib/utils";

const TIMES = { am: { label: "Morning", icon: Sun }, pm: { label: "Evening", icon: Moon } };

function Column({ time, ids, catalog, onChange, onMove }) {
  const T = TIMES[time];
  const move = (i, d) => {
    const next = [...ids];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <section className="min-w-0 rounded-[2rem] bg-white p-5 shadow-card" aria-label={`${T.label} routine`}>
      <h2 className="flex items-center gap-2 font-display text-2xl font-bold"><T.icon size={20} className="text-ocean" /> {T.label} <span className="font-sans text-sm font-normal text-soft">· {ids.length} step{ids.length === 1 ? "" : "s"}</span></h2>
      {ids.length === 0 ? (
        <p className="mt-4 rounded-2xl border-2 border-dashed border-haze p-8 text-center text-sm text-soft">Add products from the shelf below.</p>
      ) : (
        <Reorder.Group axis="y" values={ids} onReorder={onChange} className="mt-4 space-y-2">
          {ids.map((id, i) => {
            const p = byId(catalog, id);
            if (!p) return null;
            return (
              <Reorder.Item key={id} value={id} className="flex cursor-grab items-center gap-2 rounded-2xl bg-milk p-2 active:cursor-grabbing">
                <GripVertical size={16} className="shrink-0 text-soft" aria-hidden="true" />
                <span className="w-5 text-center text-xs font-bold text-soft">{i + 1}</span>
                <img src={p.image} alt="" className="h-12 w-12 rounded-xl object-cover" draggable={false} />
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block text-[11px] font-bold uppercase tracking-widest text-soft">{steps.find((s) => s.id === p.step)?.label}</span>
                  <Link to={`/p/${p.id}`} className="text-sm font-semibold hover:text-ocean">{p.name}</Link>
                </span>
                <span className="flex shrink-0 items-center">
                  <button type="button" disabled={!i} onClick={() => move(i, -1)} className="hidden h-8 w-8 items-center justify-center rounded-full hover:bg-haze disabled:opacity-25 sm:flex" aria-label={`Move ${p.name} up`}><ArrowUp size={14} /></button>
                  <button type="button" disabled={i === ids.length - 1} onClick={() => move(i, 1)} className="hidden h-8 w-8 items-center justify-center rounded-full hover:bg-haze disabled:opacity-25 sm:flex" aria-label={`Move ${p.name} down`}><ArrowDown size={14} /></button>
                  <button type="button" onClick={() => onMove(id)} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-haze" aria-label={`Move ${p.name} to ${time === "am" ? "evening" : "morning"}`} title={`Move to ${time === "am" ? "evening" : "morning"}`}><ArrowLeftRight size={14} /></button>
                  <button type="button" onClick={() => onChange(ids.filter((x) => x !== id))} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-haze" aria-label={`Remove ${p.name}`}><X size={14} /></button>
                </span>
              </Reorder.Item>
            );
          })}
        </Reorder.Group>
      )}
    </section>
  );
}

export default function Routine() {
  const { state, dispatch, catalog } = useStore();
  const toast = useToast();
  const routine = state.routine;
  const [step, setStep] = useState("all");
  const [q, setQ] = useState("");
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const set = (r) => dispatch({ type: "routine/set", routine: r });
  const a = useMemo(() => analyseRoutine(routine, catalog), [routine, catalog]);
  const unique = [...new Set([...routine.am, ...routine.pm])].map((id) => byId(catalog, id)).filter(Boolean);
  const cost = round2(unique.reduce((s, p) => s + p.sizes[0][1], 0));
  const shelf = catalog.filter((p) => p.cat !== "set" && (step === "all" || p.step === step) && (!q || p.name.toLowerCase().includes(q.toLowerCase())));
  const pmAct = new Set(routine.pm.flatMap((id) => byId(catalog, id)?.actives || []));
  const alternate = pmAct.has("retinol") && (pmAct.has("aha") || pmAct.has("bha"));
  const acidName = routine.pm.map((id) => byId(catalog, id)).find((p) => p?.actives.some((x) => x === "aha" || x === "bha"))?.name;
  const retName = routine.pm.map((id) => byId(catalog, id)).find((p) => p?.actives.includes("retinol"))?.name;

  const addTo = (time, p) => {
    if (routine[time].includes(p.id)) return toast("Already in that routine");
    set({ ...routine, [time]: sortByLayer([...routine[time], p.id], catalog) });
    toast(`${p.name} → ${time === "am" ? "morning" : "evening"}`);
  };
  const moveAcross = (from) => (id) => {
    const to = from === "am" ? "pm" : "am";
    set({ ...routine, [from]: routine[from].filter((x) => x !== id), [to]: routine[to].includes(id) ? routine[to] : sortByLayer([...routine[to], id], catalog) });
  };
  const addAll = () => {
    const ok = unique.filter((p) => p.stock > 0);
    ok.forEach((p) => dispatch({ type: "cart/add", line: { key: lineKey(p.id, p.sizes[0][0], 0), id: p.id, size: p.sizes[0][0], qty: 1, sub: 0 } }));
    toast(`${ok.length} products added${ok.length < unique.length ? " (sold-out items skipped)" : ""}`);
    openBag();
  };
  const ring = 2 * Math.PI * 34;

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-ocean">Routine builder</p>
          <h1 className="mt-2 font-display text-5xl font-bold tracking-tight sm:text-6xl">Build your routine</h1>
          <p className="mt-2 max-w-xl text-soft">Add products, drag to reorder, and we'll check layering and ingredient clashes as you go.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" to="/quiz"><Sparkles size={15} /> Start from the quiz</Button>
          <Button variant="outline" size="sm" disabled={!unique.length} onClick={() => { set({ am: sortByLayer(routine.am, catalog), pm: sortByLayer(routine.pm, catalog) }); toast("Layered thin to thick"); }}><Wand2 size={15} /> Auto-order</Button>
          <Button variant="ghost" size="sm" disabled={!unique.length} onClick={() => set({ am: [], pm: [] })}><Trash2 size={15} /> Clear</Button>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1fr_340px]">
        <Column time="am" ids={routine.am} catalog={catalog} onChange={(am) => set({ ...routine, am })} onMove={moveAcross("am")} />
        <Column time="pm" ids={routine.pm} catalog={catalog} onChange={(pm) => set({ ...routine, pm })} onMove={moveAcross("pm")} />
        <aside className="min-w-0 space-y-4 lg:row-span-2">
          <div className="rounded-[2rem] bg-navy p-6 text-milk">
            <div className="flex items-center gap-5">
              <svg viewBox="0 0 80 80" className="h-20 w-20 -rotate-90" aria-hidden="true"><circle cx="40" cy="40" r="34" stroke="rgba(255,255,255,.12)" strokeWidth="8" fill="none" /><circle cx="40" cy="40" r="34" stroke={a.score > 80 ? "#7BE0B5" : a.score > 55 ? "#C4EEF4" : "#FFC67A"} strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray={ring} strokeDashoffset={unique.length ? ring * (1 - a.score / 100) : ring} className="transition-all duration-700" /></svg>
              <div><p className="text-sm text-milk/60">Routine health</p><p className="font-display text-4xl font-bold">{unique.length ? `${a.score}/100` : "—"}</p></div>
            </div>
            <p className="mt-4 text-sm text-milk/70">{!unique.length ? "Add a few products to get a score." : a.issues.length ? `${a.issues.length} thing${a.issues.length > 1 ? "s" : ""} to look at.` : "Looks great. Nothing clashes."}</p>
            <div className="mt-5 flex items-baseline justify-between border-t border-milk/10 pt-4"><span className="text-milk/60">{unique.length} product{unique.length === 1 ? "" : "s"}</span><span className="font-display text-3xl font-bold">{money(cost)}</span></div>
            <div className="mt-4 grid gap-2">
              <Button variant="accent" disabled={!unique.length} onClick={addAll}><ShoppingBag size={16} /> Add routine to bag</Button>
              <Button variant="ghostLight" disabled={!unique.length} onClick={() => { setName(`My routine ${state.routines.length + 1}`); setSaving(true); }}><Save size={16} /> Save routine</Button>
            </div>
          </div>
          {a.issues.map((x, i) => (
            <div key={i} className={`flex gap-3 rounded-2xl p-4 text-sm ${x.level === "warn" ? "bg-[#FFE7C2]" : "bg-aqua/50"}`}>
              {x.level === "warn" ? <AlertTriangle size={18} className="shrink-0 text-[#C27A0E]" /> : <Info size={18} className="shrink-0 text-ocean" />}
              <div className="flex-1">
                <p>{x.text}</p>
                {x.fix && <button type="button" onClick={() => set({ ...routine, [x.fix]: sortByLayer(routine[x.fix], catalog) })} className="mt-2 font-semibold text-ocean">Fix the order</button>}
                {x.add && <button type="button" onClick={() => addTo("am", byId(catalog, x.add))} className="mt-2 flex items-center gap-1 font-semibold text-ocean"><Plus size={14} /> Add {byId(catalog, x.add).name}</button>}
              </div>
            </div>
          ))}
          {a.tips.map((t) => <p key={t} className="flex gap-3 rounded-2xl bg-white p-4 text-sm shadow-card"><Lightbulb size={18} className="shrink-0 text-ocean" /> {t}</p>)}
          {alternate && (
            <div className="rounded-2xl bg-white p-4 shadow-card">
              <p className="flex items-center gap-2 font-semibold"><CalendarDays size={16} className="text-ocean" /> Suggested evening schedule</p>
              <ul className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px]">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => { const k = ["R", "A", "—", "R", "A", "—", "R"][i]; return <li key={d} className={`rounded-lg py-2 ${k === "R" ? "bg-ocean text-white" : k === "A" ? "bg-blush" : "bg-shell"}`}><b className="block">{d}</b>{k === "R" ? "Retinol" : k === "A" ? "Acid" : "Rest"}</li>; })}
              </ul>
              <p className="mt-2 text-xs text-soft">Retinol: {retName}. Acid: {acidName}. Rest nights: just cleanse and moisturise.</p>
            </div>
          )}
          {state.routines.length > 0 && (
            <div className="rounded-2xl bg-white p-4 shadow-card">
              <p className="font-semibold">Saved routines</p>
              <ul className="mt-2 divide-y divide-haze">
                {state.routines.map((r) => (
                  <li key={r.id} className="flex items-center gap-2 py-2 text-sm">
                    <span className="min-w-0 flex-1"><b className="block truncate">{r.name}</b><span className="text-soft">{r.am.length + r.pm.length} steps · {fmtDate(r.at)}</span></span>
                    <button type="button" onClick={() => { set({ am: r.am, pm: r.pm }); toast(`Loaded ${r.name}`); }} className="rounded-full bg-aqua px-3 py-1 font-semibold">Load</button>
                    <button type="button" onClick={() => dispatch({ type: "routine/delete", id: r.id })} aria-label={`Delete ${r.name}`} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-haze"><Trash2 size={14} /></button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>

        <section className="min-w-0 lg:col-span-2" aria-label="Product shelf">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-2 font-display text-2xl font-bold">The shelf</h2>
            <label className="flex h-10 items-center gap-2 rounded-full border border-navy/15 bg-white px-3"><Search size={15} className="text-soft" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a product" aria-label="Find a product" className="w-36 bg-transparent text-sm outline-none" /></label>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-2 no-scrollbar">{[{ id: "all", label: "All" }, ...steps].map((s) => <button key={s.id} type="button" aria-pressed={step === s.id} onClick={() => setStep(s.id)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${step === s.id ? "bg-navy text-milk" : "bg-white shadow-card"}`}>{s.label}</button>)}</div>
          {shelf.length === 0 ? <Empty title="Nothing here" /> : (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {shelf.map((p) => (
                <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-card">
                  <img src={p.image} alt="" className="h-16 w-14 rounded-xl object-cover" />
                  <span className="min-w-0 flex-1 leading-tight"><Link to={`/p/${p.id}`} className="text-sm font-semibold hover:text-ocean">{p.name}</Link><span className="mt-0.5 block text-xs text-soft">{steps.find((s) => s.id === p.step)?.label} · {money(p.sizes[0][1])}{p.time !== "both" && ` · ${p.time === "am" ? "AM" : "PM"} only`}</span></span>
                  <span className="flex shrink-0 gap-1">
                    {p.time !== "pm" && <button type="button" onClick={() => addTo("am", p)} aria-label={`Add ${p.name} to morning`} className={`flex h-9 w-9 items-center justify-center rounded-full ${routine.am.includes(p.id) ? "bg-ocean text-white" : "bg-butter hover:bg-[#ebe4a8]"}`}><Sun size={15} /></button>}
                    {p.time !== "am" && <button type="button" onClick={() => addTo("pm", p)} aria-label={`Add ${p.name} to evening`} className={`flex h-9 w-9 items-center justify-center rounded-full ${routine.pm.includes(p.id) ? "bg-ocean text-white" : "bg-[#DCE6FF] hover:bg-[#c9d7ff]"}`}><Moon size={15} /></button>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <Modal open={saving} onClose={() => setSaving(false)} label="Save routine">
        <form className="space-y-4 p-6 sm:p-8" onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; dispatch({ type: "routine/save", saved: { id: newRef("RT-"), name: name.trim(), am: routine.am, pm: routine.pm, at: Date.now() } }); setSaving(false); toast("Routine saved"); }}>
          <h2 className="font-display text-3xl font-bold">Save this routine</h2>
          <Field label="Routine name" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          <Button type="submit" className="w-full"><Save size={16} /> Save</Button>
        </form>
      </Modal>
    </div>
  );
}
