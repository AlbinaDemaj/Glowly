import { useState } from "react";
import { ChevronDown, Send, CheckCircle2, Mail, Phone, MapPin, Search } from "lucide-react";
import { Button, Field } from "../components/ui";
import { useStore, useToast, newRef } from "../store/store";
import { faqs, store } from "../data/shop";
import { validate, validators } from "../lib/utils";

export default function Contact() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(0);
  const [f, setF] = useState({ name: state.profile.name || "", email: state.profile.email || "", order: "", message: "" });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [track, setTrack] = useState("");
  const [trackErr, setTrackErr] = useState("");
  return (
    <div className="container-x py-10">
      <h1 className="font-display text-5xl font-bold tracking-tight sm:text-6xl">How can we help?</h1>
      <form className="mt-6 flex max-w-lg gap-2" onSubmit={(e) => { e.preventDefault(); const o = state.orders.find((x) => x.id === track.trim().toUpperCase()); if (o) window.location.hash = `#/order/${o.id}`; else setTrackErr("We can't find that order number on this device."); }}>
        <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-full border border-navy/15 bg-white px-4"><Search size={16} className="text-soft" /><input value={track} onChange={(e) => { setTrack(e.target.value); setTrackErr(""); }} placeholder="Track an order: GL-XXXXXX" aria-label="Order number" className="min-w-0 flex-1 bg-transparent uppercase outline-none" /></label>
        <Button type="submit">Track</Button>
      </form>
      {trackErr && <p className="mt-2 text-sm text-[#C2413A]">{trackErr}</p>}

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <h2 className="font-display text-3xl font-bold">Questions</h2>
          <div className="mt-4 divide-y divide-haze border-y border-haze">
            {faqs.map((q, n) => (
              <div key={q.q}>
                <button type="button" aria-expanded={open === n} onClick={() => setOpen(open === n ? -1 : n)} className="flex w-full items-center justify-between gap-4 py-5 text-left text-lg font-semibold">{q.q}<ChevronDown className={`shrink-0 transition ${open === n ? "rotate-180" : ""}`} /></button>
                {open === n && <p className="pb-5 text-soft">{q.a}</p>}
              </div>
            ))}
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[[Mail, store.email, `mailto:${store.email}`], [Phone, store.phone, `tel:${store.phone.replace(/\s/g, "")}`], [MapPin, store.address]].map(([I, t, href]) => <div key={t} className="rounded-2xl bg-white p-4 text-sm shadow-card"><I size={18} className="text-ocean" />{href ? <a href={href} className="mt-2 block break-words font-semibold hover:text-ocean">{t}</a> : <p className="mt-2 font-semibold">{t}</p>}</div>)}
          </div>
        </section>
        <section className="h-fit rounded-[2rem] bg-white p-6 shadow-card sm:p-8">
          {sent ? (
            <div className="py-10 text-center"><CheckCircle2 size={48} className="mx-auto text-mint" /><p className="mt-4 font-display text-3xl font-bold">Message sent</p><p className="text-soft">We usually reply within a few hours.</p><Button variant="outline" className="mt-6" onClick={() => setSent(false)}>Send another</Button></div>
          ) : (
            <form noValidate className="space-y-4" onSubmit={(e) => {
              e.preventDefault();
              const errs = validate(f, { name: validators.name, email: validators.email, message: (v) => (v.trim().length >= 10 ? "" : "Tell us a little more (10+ characters).") });
              setErrors(errs);
              if (Object.keys(errs).length) return;
              dispatch({ type: "message", message: { id: newRef("M-"), ...f, at: Date.now() } });
              setSent(true);
              setF({ ...f, message: "", order: "" });
              toast("Message sent");
            }}>
              <h2 className="font-display text-3xl font-bold">Write to us</h2>
              <Field label="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={errors.name} />
              <Field label="Email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={errors.email} />
              <Field as="select" label="Order (optional)" value={f.order} onChange={(e) => setF({ ...f, order: e.target.value })}><option value="">Not about an order</option>{state.orders.map((o) => <option key={o.id} value={o.id}>{o.id}</option>)}</Field>
              <Field as="textarea" label="Message" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} error={errors.message} />
              <Button type="submit" className="w-full"><Send size={16} /> Send message</Button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
