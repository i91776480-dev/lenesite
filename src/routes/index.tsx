import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/site/Hero";
import { Booking } from "@/components/site/Booking";
import { Motion } from "@/components/site/Motion";
import { Works } from "@/components/site/Works";
import { Contact } from "@/components/site/Contact";
import { Chatbot } from "@/components/site/Chatbot";
import { publicDataQuery } from "@/lib/clinic-queries";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Studio Lene Pinheiro | Depilação a Laser e Estética" },
      { name: "description", content: "Combos de depilação a laser a partir de R$ 40. Agende online com Lene Pinheiro em Renascença." },
      { property: "og:title", content: "Studio Lene Pinheiro" },
      { property: "og:description", content: "Estética premium e depilação a laser. Agende seu horário online." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicDataQuery),
  component: Index,
  errorComponent: () => <div className="p-20 text-center">Não foi possível carregar o site. Recarregue a página.</div>,
  notFoundComponent: () => <div className="p-20 text-center">Página não encontrada.</div>,
});

function Index() {
  const [open, setOpen] = useState(false);
  const openBooking = () => {
    setOpen(true);
    setTimeout(() => document.getElementById("agendar")?.scrollIntoView({ behavior: "smooth" }), 50);
  };
  return (
    <main className="bg-background">
      <Hero onBook={openBooking} />
      {open && (
      <section id="agendar" className="scroll-mt-4 px-6 py-24">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.4em] text-primary">Agendamento online</p>
        <h2 className="mt-3 text-center text-5xl sm:text-6xl">Combos & preços</h2>
        <p className="mx-auto mt-4 max-w-xl text-center text-muted-foreground">Escolha seu procedimento para ver os horários disponíveis.</p>
        <div className="mt-12">
          <Booking />
        </div>
      </section>
      )}
      <Motion />
      <Works />
      <Contact />
      <Chatbot onBook={openBooking} />
    </main>
  );
}
