// Módulo "Schedule": la queue (comisiones activas y en qué etapa van) y el calendario (lo que trabajó cada día y sus
// días libres). Solo lógica; cada web lo dibuja a su manera.
import type { CalendarDay, Commission, Schedule } from "./types";

// Etapas en orden; "delivered" = terminada, sale de la queue
export const STEPS = [
  ["waiting-payment", "Waiting payment"],
  ["ready-to-start", "Ready to start"],
  ["sketch", "Sketch"],
  ["lineart", "Lineart"],
  ["color", "Color"],
  ["rendering", "Rendering"],
] as const;

export const stepOf = (c: Commission) => STEPS.findIndex(([v]) => v === c.stage); // -1 = delivered o desconocida
export const activeQueue = (queue: Commission[] = []) => queue.filter((c) => stepOf(c) >= 0);

export type Day = { activities: CalendarDay["activities"]; off?: string };

// "AAAA-MM-DD" → lo que pasó ese día. Sábado y domingo son libres si weekendsOff (salvo que ese día tenga trabajo).
export function dayInfo(calendar: CalendarDay[] = [], schedule?: Pick<Schedule, "weekendsOff">) {
  const byDay = new Map(calendar.map((d) => [d.day, d]));
  return (key: string): Day => {
    const d = byDay.get(key);
    const activities = d?.activities ?? [];
    const wd = new Date(`${key}T12:00:00Z`).getUTCDay();
    const off = d?.dayOff ? d.note || "Day off" : schedule?.weekendsOff && !activities.length && (wd === 0 || wd === 6) ? "Weekend" : undefined;
    return { activities, off };
  };
}

const pad = (n: number) => String(n).padStart(2, "0");
export const dayKey = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`; // m: 0 a 11

// Las semanas de un mes (lunes primero); null = casilla vacía antes del 1 o después del último día
export function monthWeeks(y: number, m: number): (string | null)[][] {
  const first = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => dayKey(y, m, i + 1))];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}
