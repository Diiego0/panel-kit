// Calendario con teclado, la parte sin navegador: a qué día lleva cada tecla. El hook está en client/calendar.ts.
// Días como "AAAA-MM-DD" (los de schedule.ts) y meses como { y, m } con m de 0 a 11.

export type Month = { y: number; m: number };

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;

export const monthOf = (day: string): Month => ({ y: +day.slice(0, 4), m: +day.slice(5, 7) - 1 });
export const inMonth = (day: string, month: Month) => day.startsWith(`${month.y}-${pad(month.m + 1)}-`);

// El día que recibe el Tab dentro del mes que se ve: el elegido si está en él; si no, el 1
export const tabbableDay = (picked: string | null | undefined, month: Month) =>
  picked && inMonth(picked, month) ? picked : `${month.y}-${pad(month.m + 1)}-01`;

const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

// Flechas: ±1 día, arriba/abajo: ±1 semana (puede pasar a otro mes), Inicio/Fin: primer/último día del mes que se ve.
// null = esa tecla no mueve el calendario.
export function calendarKey(key: string, day: string, month: Month): string | null {
  const [y, m, d] = day.split("-").map(Number);
  if (STEPS[key]) return iso(new Date(Date.UTC(y, m - 1, d + STEPS[key])));
  if (key === "Home") return iso(new Date(Date.UTC(month.y, month.m, 1)));
  if (key === "End") return iso(new Date(Date.UTC(month.y, month.m + 1, 0)));
  return null;
}
