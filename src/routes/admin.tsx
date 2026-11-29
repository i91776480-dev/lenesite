import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Trash2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminAction, adminLogin, getAdminData, type AdminAction } from "@/lib/clinic.functions";
import { brl, WEEKDAYS } from "@/lib/slots";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin | Studio Lene Pinheiro" },
      { name: "description", content: "Painel administrativo do Studio Lene Pinheiro." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Admin | Studio Lene Pinheiro" },
      { property: "og:description", content: "Painel administrativo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

const KEY = "lp-admin-pw";

function fileToPhoto(file: File): Promise<{ base64: string; contentType: string; ext: string }> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => {
      const s = String(r.result);
      res({ base64: s.slice(s.indexOf(",") + 1), contentType: file.type, ext: (file.name.split(".").pop() ?? "jpg").slice(0, 5).toLowerCase() });
    };
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}

function AdminPage() {
  const [pw, setPw] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const login = useServerFn(adminLogin);
  useEffect(() => { setPw(sessionStorage.getItem(KEY)); }, []);

  if (!pw) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-soft-gradient px-6">
        <form
          className="w-full max-w-sm rounded-3xl border border-border bg-card p-8 shadow-rose"
          onSubmit={async (e) => {
            e.preventDefault();
            const r = await login({ data: { password: input } });
            if (r.ok) { sessionStorage.setItem(KEY, input); setPw(input); } else toast.error("Senha incorreta");
          }}
        >
          <h1 className="text-4xl">Área administrativa</h1>
          <Label htmlFor="pw" className="mt-6 block">Senha</Label>
          <Input id="pw" type="password" value={input} onChange={(e) => setInput(e.target.value)} className="mt-1 h-12 rounded-xl" />
          <Button type="submit" className="mt-6 h-12 w-full rounded-full bg-rose-gradient">Entrar</Button>
          <Link to="/" className="mt-4 block text-center text-sm text-muted-foreground underline">Voltar ao site</Link>
        </form>
      </main>
    );
  }
  return <Dashboard pw={pw} onLogout={() => { sessionStorage.removeItem(KEY); setPw(null); }} />;
}

function Dashboard({ pw, onLogout }: { pw: string; onLogout: () => void }) {
  const qc = useQueryClient();
  const fetchData = useServerFn(getAdminData);
  const q = useQuery({ queryKey: ["admin", pw], queryFn: () => fetchData({ data: { password: pw } }), retry: false });
  const act = useServerFn(adminAction);
  const mut = useMutation({
    mutationFn: (action: AdminAction) => act({ data: { password: pw, action } }),
    onSuccess: () => { toast.success("Salvo!"); qc.invalidateQueries({ queryKey: ["admin"] }); qc.invalidateQueries({ queryKey: ["public-data"] }); },
    onError: () => toast.error("Erro ao salvar"),
  });

  if (q.isError) return <div className="p-10 text-center">Sessão inválida. <button className="underline" onClick={onLogout}>Entrar novamente</button></div>;
  if (!q.data) return <div className="p-10 text-center text-muted-foreground">Carregando…</div>;
  const d = q.data;

  return (
    <main className="min-h-screen bg-muted/40 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between gap-4">
          <h1 className="text-4xl">Painel Lene Pinheiro</h1>
          <div className="flex gap-2"><Button asChild variant="outline"><Link to="/">Ver site</Link></Button><Button variant="ghost" onClick={onLogout}><LogOut /> Sair</Button></div>
        </div>
        <Tabs defaultValue="agenda">
          <TabsList className="flex-wrap">
            <TabsTrigger value="agenda">Agendamentos</TabsTrigger>
            <TabsTrigger value="servicos">Combos e preços</TabsTrigger>
            <TabsTrigger value="atendentes">Atendentes</TabsTrigger>
            <TabsTrigger value="horarios">Horários</TabsTrigger>
            <TabsTrigger value="fotos">Carrossel</TabsTrigger>
          </TabsList>

          <TabsContent value="agenda" className="space-y-2">
            {d.appointments.length === 0 && <p className="text-muted-foreground">Nenhum agendamento ainda.</p>}
            {d.appointments.map((a) => (
              <div key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border bg-card p-4">
                <div className="min-w-0">
                  <p className="font-medium">{new Date(a.date + "T12:00").toLocaleDateString("pt-BR")} às {a.time.slice(0, 5)} · {a.client_name}</p>
                  <p className="truncate text-sm text-muted-foreground">{a.service_name} · {d.attendants.find((x) => x.id === a.attendant_id)?.name} · <a className="text-primary underline" href={`https://wa.me/55${a.client_whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">{a.client_whatsapp}</a></p>
                </div>
                <Button size="icon" variant="ghost" aria-label="Excluir agendamento" onClick={() => confirm("Excluir agendamento?") && mut.mutate({ kind: "deleteAppointment", id: a.id })}><Trash2 /></Button>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="servicos"><Services d={d} save={mut.mutate} /></TabsContent>
          <TabsContent value="atendentes"><Attendants d={d} save={mut.mutate} /></TabsContent>
          <TabsContent value="horarios"><Hours d={d} save={mut.mutate} /></TabsContent>
          <TabsContent value="fotos"><Photos d={d} save={mut.mutate} pending={mut.isPending} /></TabsContent>
        </Tabs>
      </div>
    </main>
  );
}

type D = Awaited<ReturnType<typeof getAdminData>>;
type Save = (a: AdminAction) => void;

function Services({ d, save }: { d: D; save: Save }) {
  const [name, setName] = useState(""); const [price, setPrice] = useState(""); const [cat, setCat] = useState<"combo" | "avulso">("combo");
  return (
    <div className="space-y-6">
      <form className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[1fr_120px_140px_auto]" onSubmit={(e) => { e.preventDefault(); const p = Number(price.replace(",", ".")); if (!name || isNaN(p)) return; save({ kind: "saveService", name, price: p, category: cat }); setName(""); setPrice(""); }}>
        <Input placeholder="Nome do combo/área" value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder="Preço" value={price} onChange={(e) => setPrice(e.target.value)} />
        <select className="rounded-md border border-input bg-background px-3" value={cat} onChange={(e) => setCat(e.target.value as "combo" | "avulso")}><option value="combo">Combo</option><option value="avulso">Avulso</option></select>
        <Button type="submit">Adicionar</Button>
      </form>
      {(["combo", "avulso"] as const).map((c) => (
        <div key={c}>
          <h3 className="mb-2 text-2xl">{c === "combo" ? "Combos" : "Áreas avulsas"}</h3>
          <div className="space-y-2">
            {d.services.filter((s) => s.category === c).map((s) => <ServiceRow key={s.id} s={s} save={save} />)}
          </div>
        </div>
      ))}
    </div>
  );
}

function ServiceRow({ s, save }: { s: D["services"][number]; save: Save }) {
  const [name, setName] = useState(s.name); const [price, setPrice] = useState(String(s.price));
  const dirty = name !== s.name || Number(price) !== s.price;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_100px_auto_auto] items-center gap-2 rounded-xl border border-border bg-card p-2">
      <Input value={name} onChange={(e) => setName(e.target.value)} />
      <Input value={price} onChange={(e) => setPrice(e.target.value)} aria-label="Preço" />
      <Button size="sm" disabled={!dirty} onClick={() => save({ kind: "saveService", id: s.id, name, price: Number(price.replace(",", ".")), category: s.category as "combo" | "avulso" })}>Salvar</Button>
      <Button size="icon" variant="ghost" aria-label="Excluir" onClick={() => confirm("Excluir?") && save({ kind: "deleteService", id: s.id })}><Trash2 /></Button>
    </div>
  );
}

function Attendants({ d, save }: { d: D; save: Save }) {
  const [name, setName] = useState(""); const [file, setFile] = useState<File | null>(null);
  return (
    <div className="space-y-4">
      <form className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[1fr_1fr_auto]" onSubmit={async (e) => { e.preventDefault(); if (!name) return; const photo = file ? await fileToPhoto(file) : undefined; save({ kind: "saveAttendant", name, slot_minutes: 60, ...(photo ? { photo } : {}) }); setName(""); setFile(null); }}>
        <Input placeholder="Nome da atendente" value={name} onChange={(e) => setName(e.target.value)} />
        <Input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <Button type="submit">Adicionar</Button>
      </form>
      {d.attendants.map((a) => (
        <div key={a.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-card p-4">
          {a.photo_url ? <img src={a.photo_url} alt={a.name} className="h-14 w-14 rounded-full object-cover" /> : <div className="h-14 w-14 rounded-full bg-accent" />}
          <div className="min-w-0"><p className="font-medium">{a.name}</p><p className="text-sm text-muted-foreground">Atendimentos de {a.slot_minutes} min</p></div>
          <div className="flex items-center gap-2">
            <select aria-label="Duração" className="rounded-md border border-input bg-background px-2 py-1 text-sm" value={a.slot_minutes} onChange={(e) => save({ kind: "saveAttendant", id: a.id, name: a.name, slot_minutes: Number(e.target.value) })}>
              {[30, 45, 60, 90, 120].map((m) => <option key={m} value={m}>{m} min</option>)}
            </select>
            <label className="cursor-pointer text-sm text-primary underline">Foto<input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) save({ kind: "saveAttendant", id: a.id, name: a.name, slot_minutes: a.slot_minutes, photo: await fileToPhoto(f) }); }} /></label>
            <Button size="icon" variant="ghost" aria-label="Excluir" onClick={() => confirm(`Excluir ${a.name}?`) && save({ kind: "deleteAttendant", id: a.id })}><Trash2 /></Button>
          </div>
        </div>
      ))}
    </div>
  );
}

function Hours({ d, save }: { d: D; save: Save }) {
  const [att, setAtt] = useState(d.attendants[0]?.id ?? ""); const [wd, setWd] = useState(2); const [s, setS] = useState("08:00"); const [e, setE] = useState("18:00");
  return (
    <div className="space-y-4">
      <form className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-5" onSubmit={(ev) => { ev.preventDefault(); if (att && s < e) save({ kind: "addHour", attendant_id: att, weekday: wd, start_time: s, end_time: e }); }}>
        <select aria-label="Atendente" className="rounded-md border border-input bg-background px-3" value={att} onChange={(x) => setAtt(x.target.value)}>{d.attendants.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
        <select aria-label="Dia" className="rounded-md border border-input bg-background px-3" value={wd} onChange={(x) => setWd(Number(x.target.value))}>{WEEKDAYS.map((w, i) => <option key={w} value={i}>{w}</option>)}</select>
        <Input type="time" value={s} onChange={(x) => setS(x.target.value)} aria-label="Início" />
        <Input type="time" value={e} onChange={(x) => setE(x.target.value)} aria-label="Fim" />
        <Button type="submit">Adicionar</Button>
      </form>
      {d.attendants.map((a) => (
        <div key={a.id} className="rounded-2xl border border-border bg-card p-4">
          <h3 className="text-2xl">{a.name}</h3>
          <div className="mt-2 divide-y divide-border">
            {WEEKDAYS.map((w, i) => {
              const hs = d.hours.filter((h) => h.attendant_id === a.id && h.weekday === i);
              return (
                <div key={w} className="flex flex-wrap items-center gap-2 py-2">
                  <span className="w-24 text-sm font-medium">{w}</span>
                  {hs.length === 0 ? <span className="text-sm text-muted-foreground">Fechado</span> : hs.map((h) => (
                    <span key={h.id} className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
                      {h.start_time.slice(0, 5)} – {h.end_time.slice(0, 5)}
                      <button aria-label="Remover horário" onClick={() => save({ kind: "deleteHour", id: h.id })}><Trash2 className="h-3.5 w-3.5" /></button>
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function Photos({ d, save, pending }: { d: D; save: Save; pending: boolean }) {
  const [file, setFile] = useState<File | null>(null); const [cap, setCap] = useState("");
  return (
    <div className="space-y-4">
      <form className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[1fr_1fr_auto]" onSubmit={async (e) => { e.preventDefault(); if (!file) return; if (file.size > 6_000_000) { toast.error("Imagem muito grande (máx. 6MB)"); return; } save({ kind: "addPhoto", ...(cap ? { caption: cap } : {}), photo: await fileToPhoto(file) }); setFile(null); setCap(""); (e.target as HTMLFormElement).reset(); }}>
        <Input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <Input placeholder="Legenda (opcional)" value={cap} onChange={(e) => setCap(e.target.value)} />
        <Button type="submit" disabled={pending}>{pending ? "Enviando…" : "Adicionar foto"}</Button>
      </form>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {d.gallery.map((g) => (
          <div key={g.id} className="relative overflow-hidden rounded-2xl border border-border">
            <img src={g.image_url} alt={g.caption ?? ""} className="aspect-[4/5] w-full object-cover" />
            <Button size="icon" variant="secondary" aria-label="Remover foto" className="absolute top-2 right-2" onClick={() => confirm("Remover foto?") && save({ kind: "deletePhoto", id: g.id })}><Trash2 /></Button>
          </div>
        ))}
      </div>
    </div>
  );
}
