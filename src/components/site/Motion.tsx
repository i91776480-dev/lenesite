import { useEffect, useState } from "react";
import { Pause, Play, Sparkles } from "lucide-react";

const SERVICES = ["Depilação a Laser", "Remoção de Tatuagem", "Micropigmentação", "Clareamento Íntimo", "Black Peel", "Procedimentos estéticos"];

function Scene({ i }: { i: number }) {
  switch (i) {
    case 0:
      return (<><p className="text-xs uppercase tracking-[0.5em] text-primary">Studio</p><h3 className="mt-2 text-6xl text-shimmer">Lene Pinheiro</h3><p className="mt-6 font-display text-2xl italic text-foreground/80">Sua beleza merece esse cuidado</p></>);
    case 1:
      return (<><h3 className="text-5xl">Lene Pinheiro</h3><p className="mt-4 text-sm font-semibold uppercase tracking-[0.3em] text-primary">Especialista em Depilação a Laser</p><p className="mt-6 font-display text-xl italic text-muted-foreground">Beleza, autoestima e cuidado em cada detalhe.</p></>);
    case 2:
      return (<div className="grid w-full gap-2">{SERVICES.map((s, k) => (<div key={s} className="animate-rise rounded-2xl border border-border bg-card/80 px-4 py-3 text-sm font-medium shadow-rose backdrop-blur" style={{ animationDelay: `${k * 0.15}s` }}><Sparkles className="mr-2 inline h-4 w-4 text-primary" />{s}</div>))}</div>);
    case 3:
      return (<><p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted-foreground">Procedimentos a partir de</p><p className="mt-3 font-display text-8xl text-primary">R$ 80<span className="text-4xl">,00</span></p><div className="mt-6 space-y-1 text-sm text-foreground/80"><p>Preços acessíveis</p><p>Atendimento especializado</p><p>Cuidado e qualidade em cada procedimento</p></div></>);
    case 4:
      return (<><h3 className="text-4xl">Está esperando o quê para cuidar de você?</h3><p className="mt-4 text-muted-foreground">Agende seu horário com Lene Pinheiro!</p><a href="#agendar" className="mt-8 inline-block animate-pulse rounded-full bg-rose-gradient px-8 py-4 text-sm font-bold tracking-widest text-primary-foreground shadow-rose">QUERO AGENDAR</a></>);
    default:
      return (<><h3 className="text-6xl text-shimmer">Lene Pinheiro</h3><p className="mt-6 font-display text-2xl italic">Realce sua beleza.<br />Valorize sua autoestima.</p></>);
  }
}

export function Motion() {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setI((n) => (n + 1) % 6), 5000);
    return () => clearInterval(t);
  }, [playing]);

  return (
    <section className="relative overflow-hidden bg-blush py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-primary">Conheça o studio</p>
          <h2 className="mt-3 text-5xl sm:text-6xl">Beleza com assinatura</h2>
          <p className="mt-5 max-w-md text-muted-foreground">Tecnologia de ponta, atendimento acolhedor e resultados que elevam sua autoestima.</p>
        </div>
        <div className="relative mx-auto aspect-[9/16] w-full max-w-[340px] overflow-hidden rounded-[2rem] border border-border bg-soft-gradient shadow-rose">
          {Array.from({ length: 14 }).map((_, k) => (
            <span key={k} className="particle absolute h-1.5 w-1.5 rounded-full bg-primary/50" style={{ left: `${(k * 37) % 100}%`, top: `${(k * 53) % 100}%`, animationDelay: `${(k % 5) * 0.6}s` }} />
          ))}
          <div key={i} className="animate-rise relative flex h-full flex-col items-center justify-center px-8 text-center">
            <Scene i={i} />
          </div>
          <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-3">
            {Array.from({ length: 6 }).map((_, k) => (
              <button key={k} aria-label={`Cena ${k + 1}`} onClick={() => setI(k)} className={`h-1.5 rounded-full transition-all ${k === i ? "w-6 bg-primary" : "w-1.5 bg-primary/30"}`} />
            ))}
            <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pausar animação" : "Reproduzir animação"} className="ml-2 rounded-full bg-card/80 p-1.5 text-primary">
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
