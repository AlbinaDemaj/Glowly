import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Sun, Moon, Sparkles, RotateCcw } from "lucide-react";
import { Button } from "../components/ui";
import { useStore, useToast } from "../store/store";
import { concerns, quiz, skinTypes } from "../data/shop";
import { byId, money, quizRoutine, round2 } from "../lib/utils";

export default function Quiz() {
  const { state, dispatch, catalog } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [i, setI] = useState(state.quiz ? quiz.length : 0);
  const [a, setA] = useState(state.quiz?.answers || {});
  const result = i >= quiz.length ? quizRoutine(a, catalog) : null;

  if (result) {
    const ids = [...new Set([...result.am, ...result.pm])];
    const cost = round2(ids.reduce((s, id) => s + byId(catalog, id).sizes[0][1], 0));
    return (
      <div className="container-x py-12">
        <div className="rounded-[2.5rem] bg-gradient-to-br from-aqua via-milk to-blush p-8 sm:p-12">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-ocean">Your results</p>
          <h1 className="mt-3 font-display text-5xl font-bold tracking-tight sm:text-6xl">{skinTypes.find((s) => s.id === result.type)?.label}{result.sensitive ? ", sensitive" : ""} skin</h1>
          <p className="mt-3 max-w-xl text-lg text-soft">Focused on {result.concerns.length ? result.concerns.map((c) => concerns.find((x) => x.id === c)?.label.toLowerCase()).join(" and ") : "healthy, balanced skin"}. Here's a routine that fits, already layered and checked for clashes.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {[["am", Sun, "Morning"], ["pm", Moon, "Evening"]].map(([k, Icon, l]) => (
              <div key={k} className="rounded-[1.75rem] bg-white p-5 shadow-card">
                <p className="flex items-center gap-2 font-display text-2xl font-bold"><Icon size={20} className="text-ocean" /> {l}</p>
                <ol className="mt-4 space-y-2">{result[k].map((id, n) => { const p = byId(catalog, id); return <li key={id} className="flex items-center gap-3"><span className="w-4 text-xs text-soft">{n + 1}</span><img src={p.image} alt="" className="h-12 w-12 rounded-xl object-cover" /><a href={`#/p/${p.id}`} className="flex-1 font-semibold leading-tight hover:text-ocean">{p.name}</a><span className="text-sm">{money(p.sizes[0][1])}</span></li>; })}</ol>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" onClick={() => { dispatch({ type: "routine/set", routine: { am: result.am, pm: result.pm } }); toast("Loaded into the routine builder"); navigate("/routine"); }}><Sparkles size={18} /> Open in routine builder</Button>
            <Button size="lg" variant="outline" onClick={() => { ids.forEach((id) => { const p = byId(catalog, id); if (p.stock > 0) dispatch({ type: "cart/add", line: { key: `${id}|${p.sizes[0][0]}|0`, id, size: p.sizes[0][0], qty: 1, sub: 0 } }); }); toast("Routine added to your bag"); window.dispatchEvent(new Event("glowly:bag")); }}>Add all to bag · {money(cost)}</Button>
            <Button size="lg" variant="ghost" onClick={() => { setA({}); setI(0); dispatch({ type: "quiz", quiz: null }); }}><RotateCcw size={16} /> Retake</Button>
          </div>
        </div>
      </div>
    );
  }

  const q = quiz[i];
  const sel = [].concat(a[q.id] || []);
  const pick = (v) => {
    if (q.multi) {
      const has = sel.includes(v);
      if (!has && sel.length >= q.multi) return;
      setA({ ...a, [q.id]: has ? sel.filter((x) => x !== v) : [...sel, v] });
      return;
    }
    const next = { ...a, [q.id]: v };
    setA(next);
    setTimeout(() => {
      if (i === quiz.length - 1) dispatch({ type: "quiz", quiz: { answers: next, at: Date.now() } });
      setI(i + 1);
    }, 200);
  };

  return (
    <div className="container-x max-w-3xl py-14">
      <p className="text-center text-sm font-semibold text-soft">Question {i + 1} of {quiz.length}</p>
      <div className="mx-auto mt-3 flex max-w-xs gap-1.5">{quiz.map((_, n) => <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= i ? "bg-ocean" : "bg-haze"}`} />)}</div>
      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.25 }}>
          <h1 className="mt-10 text-center font-display text-4xl font-bold tracking-tight sm:text-5xl">{q.q}</h1>
          {q.multi && <p className="mt-2 text-center text-soft">Choose up to {q.multi}.</p>}
          <div className={`mt-10 grid gap-3 ${q.options.length > 4 ? "sm:grid-cols-2" : ""}`}>
            {q.options.map(([v, l]) => {
              const on = sel.includes(v);
              return <button key={v} type="button" aria-pressed={on} onClick={() => pick(v)} className={`flex items-center justify-between rounded-2xl border-2 bg-white px-6 py-5 text-left text-lg font-semibold transition ${on ? "border-ocean" : "border-transparent shadow-card hover:border-navy/20"}`}>{l}<span className={`flex h-7 w-7 items-center justify-center rounded-full ${on ? "bg-ocean text-white" : "border border-navy/20"}`}>{on && <Check size={15} />}</span></button>;
            })}
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="mt-8 flex justify-between">
        <Button variant="ghost" disabled={!i} onClick={() => setI(i - 1)}><ArrowLeft size={16} /> Back</Button>
        {q.multi && <Button disabled={!sel.length} onClick={() => setI(i + 1)}>Next <ArrowRight size={16} /></Button>}
      </div>
    </div>
  );
}
