import { useEffect, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { type CarouselApi, Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { publicDataQuery } from "@/lib/clinic-queries";

export function Works() {
  const { data } = useSuspenseQuery(publicDataQuery);
  const [api, setApi] = useState<CarouselApi>();
  useEffect(() => {
    if (!api) return;
    const t = setInterval(() => api.scrollNext(), 3000);
    return () => clearInterval(t);
  }, [api]);
  if (data.gallery.length === 0) return null;
  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.4em] text-primary">Portfólio</p>
        <h2 className="mt-3 text-center text-5xl sm:text-6xl">Trabalhos da Lene</h2>
        <Carousel setApi={setApi} opts={{ align: "start", loop: true }} className="mt-12 px-2 sm:px-12">
          <CarouselContent>
            {data.gallery.map((g) => (
              <CarouselItem key={g.id} className="basis-4/5 sm:basis-1/2 lg:basis-1/3">
                <figure className="overflow-hidden rounded-3xl border border-border bg-card shadow-rose">
                  <img src={g.image_url} alt={g.caption ?? "Trabalho de Lene Pinheiro"} loading="lazy" className="aspect-[4/5] w-full object-cover transition duration-700 hover:scale-105" />
                  {g.caption && <figcaption className="p-4 text-sm text-muted-foreground">{g.caption}</figcaption>}
                </figure>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden sm:flex" />
          <CarouselNext className="hidden sm:flex" />
        </Carousel>
      </div>
    </section>
  );
}
