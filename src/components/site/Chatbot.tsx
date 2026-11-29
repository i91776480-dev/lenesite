import { useEffect, useRef, useState, type ReactNode } from "react";
import { CalendarHeart, MessageCircle, Send, Sparkles, X } from "lucide-react";
import avatar from "@/assets/lene_avatar.jpg.asset.json";
import { askAssistant } from "@/lib/chat.functions";

type Msg = { role: "user" | "assistant"; content: string };

const HELLO: Msg = {
  role: "assistant",
  content: "Olá, seja bem-vinda ao Studio Lene Pinheiro. Posso ajudar com procedimentos, preços, endereço, WhatsApp e agendamento. Como posso ajudar?",
};
const QUICK = ["Qual o endereço?", "WhatsApp e Instagram", "Quais os preços?", "Quem é a Lene?"];

function linkify(text: string): ReactNode[] {
  return text.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <a key={i} href={part.replace(/[.,;)]+$/, "")} target="_blank" rel="noreferrer" className="break-all font-medium text-primary underline underline-offset-2">
        {part.includes("wa.me") ? "Abrir WhatsApp" : part.includes("instagram") ? "Abrir Instagram" : part.includes("google") ? "Abrir no mapa" : "Abrir link"}
      </a>
    ) : (
      part
    ),
  );
}

export function Chatbot({ onBook }: { onBook: () => void }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([HELLO]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs, busy, open]);

  async function send(raw: string) {
    const content = raw.trim();
    if (!content || busy) return;
    const next = [...msgs, { role: "user" as const, content }];
    setMsgs(next);
    setText("");
    setBusy(true);
    try {
      const r = await askAssistant({ data: { messages: next.slice(-12) } });
      setMsgs((m) => [...m, { role: "assistant", content: r.ok ? r.text : r.error }]);
    } catch {
      setMsgs((m) => [...m, { role: "assistant", content: "Não consegui responder agora. Chame no WhatsApp: (38) 9247-2356." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      {open && (
        <div className="animate-chat-pop fixed inset-x-3 bottom-3 flex h-[min(640px,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-3xl border border-border bg-card/95 shadow-rose backdrop-blur-xl sm:absolute sm:inset-x-auto sm:right-0 sm:bottom-20 sm:h-[600px] sm:w-[400px]">
          <header className="relative flex items-center gap-3 bg-rose-gradient px-5 py-4 text-primary-foreground">
            <img src={avatar.url} alt="" className="h-11 w-11 rounded-full border-2 border-white/70 object-cover" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-2xl leading-none">Studio Lene Pinheiro</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs opacity-90"><span className="h-2 w-2 rounded-full bg-emerald-300" /> Assistente virtual</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Fechar chat" className="rounded-full p-2 transition hover:bg-white/20"><X className="h-5 w-5" /></button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-soft-gradient px-4 py-5">
            {msgs.map((m, i) => (
              <div key={i} className={`animate-chat-pop flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <p className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${m.role === "user" ? "rounded-br-md bg-rose-gradient text-primary-foreground" : "rounded-bl-md border border-border bg-card text-card-foreground"}`}>
                  {m.role === "assistant" ? linkify(m.content) : m.content}
                </p>
              </div>
            ))}
            {busy && (
              <div className="flex justify-start"><div className="flex gap-1.5 rounded-2xl rounded-bl-md border border-border bg-card px-4 py-3.5">
                {[0, 1, 2].map((d) => <span key={d} className="chat-dot h-2 w-2 rounded-full bg-primary" style={{ animationDelay: `${d * 0.15}s` }} />)}
              </div></div>
            )}
            <div ref={end} />
          </div>

          <div className="border-t border-border bg-card px-4 pt-3 pb-4">
            <div className="mb-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
              {QUICK.map((q) => (
                <button key={q} onClick={() => send(q)} disabled={busy} className="shrink-0 rounded-full border border-border bg-secondary px-3.5 py-1.5 text-xs font-medium text-secondary-foreground transition hover:border-primary hover:text-primary disabled:opacity-50">{q}</button>
              ))}
              <button onClick={() => { setOpen(false); onBook(); }} className="flex shrink-0 items-center gap-1.5 rounded-full bg-rose-gradient px-3.5 py-1.5 text-xs font-medium text-primary-foreground"><CalendarHeart className="h-3.5 w-3.5" /> Agendar</button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex items-center gap-2">
              <input value={text} onChange={(e) => setText(e.target.value)} maxLength={800} placeholder="Digite sua mensagem" className="h-12 min-w-0 flex-1 rounded-full border border-input bg-background px-5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/30" />
              <button type="submit" disabled={busy || !text.trim()} aria-label="Enviar" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-gradient text-primary-foreground shadow-rose transition hover:scale-105 disabled:opacity-50"><Send className="h-5 w-5" /></button>
            </form>
          </div>
        </div>
      )}

      {!open && (
        <button onClick={() => setOpen(true)} aria-label="Abrir chat" className="group relative flex h-16 items-center gap-3 rounded-full bg-rose-gradient pr-6 pl-5 text-primary-foreground shadow-rose transition hover:scale-105">
          <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-primary/30" />
          <span className="relative"><MessageCircle className="h-6 w-6" /><Sparkles className="absolute -top-2 -right-2 h-3.5 w-3.5" /></span>
          <span className="hidden text-sm font-semibold sm:block">Fale conosco</span>
        </button>
      )}
    </div>
  );
}
