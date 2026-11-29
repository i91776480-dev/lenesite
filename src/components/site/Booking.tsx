import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, ChevronLeft, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { availableSlots, brl, WEEKDAYS } from "@/lib/slots";
import { createAppointment, getBookedTimes } from "@/lib/clinic.functions";
import { publicDataQuery, STUDIO } from "@/lib/clinic-queries";

const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const clientSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome").max(100),
  whatsapp: z.string().trim().regex(/^[\d\s()+-]{10,20}$/, "WhatsApp inválido"),
});

export function Booking() {
  const { data } = useSuspenseQuery(publicDataQuery);
  const [step, setStep] = useState(1);
  const [tab, setTab] = useState<"combo" | "avulso">("combo");
  const [serviceId, setServiceId] = useState<string>();
  const [attId, setAttId] = useState<string>();
  const [date, setDate] = useState<string>();
  const [time, setTime] = useState<string>();
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [done, setDone] = useState(false);
  const qc = useQueryClient();

  const service = data.services.find((s) => s.id === serviceId);
  const att = data.attendants.find((a) => a.id === attId);
  const attHours = data.hours.filter((h) => h.attendant_id === attId);
  const days = useMemo(() => {
    const out: Date[] = [];
    const t = new Date();
    for (let i = 0; i < 28; i++) {
      const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + i);
      if (attHours.some((h) => h.weekday === d.getDay())) out.push(d);
    }
    return out;
  }, [attHours]);

  const fetchBooked = useServerFn(getBookedTimes);
  const booked = useQuery({
    queryKey: ["booked", attId, date],
    queryFn: () => fetchBooked({ data: { attendantId: attId!, date: date! } }),
    enabled: !!attId && !!date,
  });
  const slots = date && att && booked.data ? availableSlots(date, attHours, att.slot_minutes, booked.data) : [];

  const create = useServerFn(createAppointment);
  const mut = useMutation({
    mutationFn: create,
    onSuccess: (r) => {
      if (!r.ok) { toast.error(r.error); qc.invalidateQueries({ queryKey: ["booked"] }); setTime(undefined); setStep(3); return; }
      setDone(true);
      qc.invalidateQueries({ queryKey: ["booked"] });
    },
    onError: () => toast.error("Não foi possível agendar. Tente novamente."),
  });

  const submit = () => {
    const parsed = clientSchema.safeParse({ name, whatsapp });
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Dados inválidos"); return; }
    mut.mutate({ data: { attendantId: attId!, serviceId: serviceId!, date: date!, time: time!, ...parsed.data } });
  };

  const dateLabel = date ? new Date(date + "T12:00").toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" }) : "";

  if (done && service && att) {
    const msg = `Olá! Acabei de agendar pelo site: ${service.name} com ${att.name}, ${dateLabel} às ${time}. Nome: ${name}.`;
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-10 text-center shadow-rose animate-rise">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-gradient text-primary-foreground"><Check className="h-8 w-8" /></div>
        <h3 className="mt-6 text-4xl">Horário reservado!</h3>
        <p className="mt-3 text-muted-foreground">{service.name} com {att.name}<br /><span className="capitalize">{dateLabel}</span> às {time}</p>
        <Button asChild size="lg" className="mt-8 rounded-full bg-rose-gradient">
          <a href={`https://wa.me/${STUDIO.wa}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer"><MessageCircle /> Confirmar pelo WhatsApp</a>
        </Button>
        <button className="mt-4 block w-full text-sm text-muted-foreground underline" onClick={() => { setDone(false); setStep(1); setTime(undefined); setDate(undefined); }}>Fazer outro agendamento</button>
      </div>
    );
  }

  const steps = ["Procedimento", "Atendente", "Horário", "Seus dados"];
  return (
    <div className="mx-auto max-w-5xl">
      <ol className="mb-10 flex flex-wrap justify-center gap-2 sm:gap-4">
        {steps.map((s, i) => (
          <li key={s} className={cn("flex items-center gap-2 rounded-full px-4 py-2 text-sm", step === i + 1 ? "bg-rose-gradient text-primary-foreground shadow-rose" : step > i + 1 ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground")}>
            <span className="font-semibold">{i + 1}</span>{s}
          </li>
        ))}
      </ol>

      {step > 1 && (
        <button onClick={() => setStep(step - 1)} className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft className="h-4 w-4" /> Voltar</button>
      )}

      {step === 1 && (
        <div className="animate-rise">
          <div className="mb-6 flex justify-center gap-2">
            {(["combo", "avulso"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={cn("rounded-full border px-6 py-2 text-sm font-medium transition", tab === t ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary")}>
                {t === "combo" ? "Combos" : "Áreas avulsas"}
              </button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.services.filter((s) => s.category === tab).map((s) => (
              <button key={s.id} onClick={() => { setServiceId(s.id); setStep(2); }} className={cn("group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border bg-card p-5 text-left transition hover:-translate-y-0.5 hover:border-primary hover:shadow-rose", serviceId === s.id ? "border-primary" : "border-border")}>
                <span className="min-w-0 font-medium text-foreground">{s.name}</span>
                <span className="shrink-0 font-display text-2xl text-primary">{brl(s.price)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-wrap justify-center gap-6 animate-rise">
          {data.attendants.map((a) => (
            <button key={a.id} onClick={() => { setAttId(a.id); setDate(undefined); setTime(undefined); setStep(3); }} className={cn("flex w-48 flex-col items-center rounded-3xl border bg-card p-6 transition hover:-translate-y-1 hover:shadow-rose", attId === a.id ? "border-primary" : "border-border")}>
              {a.photo_url ? (
                <img src={a.photo_url} alt={a.name} className="h-24 w-24 rounded-full object-cover ring-4 ring-accent" />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-accent font-display text-3xl text-accent-foreground">{a.name[0]}</div>
              )}
              <span className="mt-4 font-display text-2xl">{a.name}</span>
              <span className="text-xs text-muted-foreground">Especialista</span>
            </button>
          ))}
        </div>
      )}

      {step === 3 && (
        <div className="animate-rise">
          <p className="mb-3 text-sm font-medium text-muted-foreground">Escolha o dia</p>
          <div className="flex gap-2 overflow-x-auto pb-3">
            {days.length === 0 && <p className="text-muted-foreground">Sem dias disponíveis para esta atendente.</p>}
            {days.map((d) => {
              const iso = toISO(d);
              return (
                <button key={iso} onClick={() => { setDate(iso); setTime(undefined); }} className={cn("flex w-20 shrink-0 flex-col items-center rounded-2xl border py-3 transition", date === iso ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary")}>
                  <span className="text-xs uppercase">{WEEKDAYS[d.getDay()]?.slice(0, 3)}</span>
                  <span className="font-display text-3xl">{d.getDate()}</span>
                  <span className="text-xs">{d.toLocaleDateString("pt-BR", { month: "short" })}</span>
                </button>
              );
            })}
          </div>
          {date && (
            <>
              <p className="mt-6 mb-3 text-sm font-medium text-muted-foreground">Horários disponíveis</p>
              {booked.isLoading ? <p className="text-muted-foreground">Carregando…</p> : slots.length === 0 ? <p className="text-muted-foreground">Nenhum horário livre neste dia.</p> : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {slots.map((s) => (
                    <button key={s} onClick={() => { setTime(s); setStep(4); }} className={cn("rounded-xl border py-3 font-medium transition", time === s ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary hover:text-primary")}>{s}</button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {step === 4 && service && att && (
        <div className="mx-auto max-w-md rounded-3xl border border-border bg-card p-8 shadow-rose animate-rise">
          <div className="mb-6 rounded-2xl bg-secondary p-4 text-sm text-secondary-foreground">
            <b>{service.name}</b> · {brl(service.price)}<br />com {att.name} · <span className="capitalize">{dateLabel}</span> às {time}
          </div>
          <div className="space-y-4">
            <div><Label htmlFor="bk-name">Nome</Label><Input id="bk-name" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} placeholder="Seu nome completo" className="mt-1 h-12 rounded-xl" /></div>
            <div><Label htmlFor="bk-wa">WhatsApp</Label><Input id="bk-wa" value={whatsapp} maxLength={20} inputMode="tel" onChange={(e) => setWhatsapp(e.target.value)} placeholder="(38) 9 9999-9999" className="mt-1 h-12 rounded-xl" /></div>
            <Button onClick={submit} disabled={mut.isPending} size="lg" className="h-12 w-full rounded-full bg-rose-gradient shadow-rose">{mut.isPending ? "Agendando…" : "Confirmar agendamento"}</Button>
          </div>
        </div>
      )}
    </div>
  );
}
