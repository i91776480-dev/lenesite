import { useEffect, useRef, useState } from "react";
import { CalendarHeart } from "lucide-react";
import { Button } from "@/components/ui/button";
import hero from "@/assets/lene_hero.png.asset.json";

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));

export function Hero({ onBook }: { onBook: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setP(clamp(-r.top / (r.height - window.innerHeight)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  const m = clamp(p / 0.7); // image travel
  const titleO = 1 - clamp(p / 0.35);
  const ctaO = clamp((p - 0.45) / 0.35);

  return (
    <section ref={ref} className="relative h-[230vh] bg-soft-gradient [--h:74vh] sm:[--h:90vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-accent/60 blur-3xl" />
        <div
          className="absolute inset-x-0 z-10 px-4 text-center"
          style={{ bottom: "calc(var(--h) * 0.76)", opacity: titleO, transform: `translateY(${-p * 120}px)` }}
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.4em] text-primary">Estética avançada</p>
          <h1 className="text-[2.2rem] leading-[1.05] font-medium text-foreground sm:text-8xl">
            Seja Bem-vindo(a) ao <br />
            <span className="text-shimmer italic">studio Lene Pinheiro</span>
          </h1>
        </div>

        <div
          className="absolute bottom-0 left-1/2 z-20 origin-bottom-left"
          style={{ transform: `translateX(calc(-50% + ${-m * 26}vw)) scale(${1 - m * 0.08})` }}
        >
          <img
            src={hero.url}
            alt="Lene Pinheiro, especialista em estética"
            fetchPriority="high"
            className="animate-hero-sway h-[var(--h)] w-auto max-w-none origin-bottom object-contain drop-shadow-2xl"
          />
        </div>

        <div
          className="absolute inset-y-0 right-0 z-30 flex w-full items-center justify-end px-6 sm:w-1/2 sm:pr-16"
          style={{ opacity: ctaO, transform: `translateY(${(1 - ctaO) * 40}px)`, pointerEvents: ctaO > 0.5 ? "auto" : "none" }}
        >
          <div className="max-w-md rounded-3xl border border-border bg-card/80 p-8 text-left shadow-rose backdrop-blur-md sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-primary">Sua vez de brilhar</p>
            <h2 className="mt-3 text-5xl font-medium text-foreground sm:text-6xl">Agende Horários</h2>
            <p className="mt-4 text-muted-foreground">
              Escolha seu procedimento, a atendente e o melhor horário. Em poucos toques, seu momento está reservado.
            </p>
            <Button size="lg" onClick={onBook} className="mt-8 h-14 rounded-full bg-rose-gradient px-8 text-base shadow-rose">
              <CalendarHeart /> Ver horários disponíveis
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
