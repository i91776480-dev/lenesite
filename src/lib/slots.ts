export type WorkingHour = { weekday: number; start_time: string; end_time: string };

const toMin = (t: string) => {
  const [h, m] = t.split(":");
  return Number(h ?? 0) * 60 + Number(m ?? 0);
};
const toHHMM = (n: number) =>
  `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;

/** Free start times for a date (YYYY-MM-DD). `now` excludes past times today. */
export function availableSlots(
  dateISO: string,
  hours: WorkingHour[],
  slotMinutes: number,
  booked: string[],
  now: Date = new Date(),
): string[] {
  const [y, mo, d] = dateISO.split("-").map(Number);
  const date = new Date(y ?? 0, (mo ?? 1) - 1, d ?? 1);
  const weekday = date.getDay();
  const bookedSet = new Set(booked.map((b) => b.slice(0, 5)));
  const isToday =
    now.getFullYear() === date.getFullYear() &&
    now.getMonth() === date.getMonth() &&
    now.getDate() === date.getDate();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const out: string[] = [];
  for (const h of hours.filter((x) => x.weekday === weekday)) {
    for (let t = toMin(h.start_time); t + slotMinutes <= toMin(h.end_time); t += slotMinutes) {
      const s = toHHMM(t);
      if (bookedSet.has(s)) continue;
      if (isToday && t <= nowMin) continue;
      if (!out.includes(s)) out.push(s);
    }
  }
  return out.sort();
}

export const WEEKDAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
export const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
