import { Instagram, MapPin, Phone } from "lucide-react";
import phone from "@/assets/instagram_phone.png.asset.json";
import { STUDIO } from "@/lib/clinic-queries";

export function Contact() {
  const items = [
    { icon: Phone, label: "Telefone / WhatsApp", value: STUDIO.phone, href: `https://wa.me/${STUDIO.wa}` },
    { icon: Instagram, label: "Instagram", value: "@studiolenepinheiro", href: STUDIO.instagram },
    { icon: MapPin, label: "Endereço", value: STUDIO.address, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Av Bio Lopes 1044 Renascença")}` },
  ];
  return (
    <footer className="relative overflow-hidden bg-soft-gradient pt-24 pb-10">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2">
        <div className="flex justify-center">
          <img src={phone.url} alt="Instagram do Studio Lene Pinheiro" loading="lazy" className="animate-phone w-64 drop-shadow-2xl sm:w-80" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-primary">Contato</p>
          <h2 className="mt-3 text-5xl sm:text-6xl">Vamos conversar?</h2>
          <ul className="mt-10 space-y-4">
            {items.map(({ icon: Icon, label, value, href }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noreferrer" className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-2xl border border-border bg-card p-5 transition hover:border-primary hover:shadow-rose">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-gradient text-primary-foreground"><Icon className="h-5 w-5" /></span>
                  <span className="min-w-0"><span className="block text-xs uppercase tracking-widest text-muted-foreground">{label}</span><span className="block truncate text-lg font-medium">{value}</span></span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-16 max-w-6xl px-6">
        <iframe
          title="Mapa do Studio Lene Pinheiro"
          src={`https://www.google.com/maps?q=${encodeURIComponent("Av Bio Lopes 1044, Renascença")}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-80 w-full rounded-3xl border border-border shadow-rose"
        />
      </div>
      <p className="mt-20 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Studio Lene Pinheiro · Realce sua beleza</p>
    </footer>
  );
}
