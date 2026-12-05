// Calendario con teclado (patrón de "date grid"): un solo día recibe el Tab y las flechas mueven el foco entre días,
// cambiando de mes cuando hace falta. La web pone su tabla y su CSS; cada botón de día lleva data-day="AAAA-MM-DD".
//
//   const grid = useRef<HTMLTableElement>(null);
//   const keys = useCalendarKeys(grid, { picked, setPicked, month, setMonth });
//   <table ref={grid} onKeyDown={keys.onKeyDown}> … <button data-day={day} tabIndex={keys.tabIndex(day)}> …
import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import type { KeyboardEvent } from "react";
import { calendarKey, inMonth, monthOf, tabbableDay, type Month } from "../calendar";

type Options = {
  picked: string | null | undefined;
  setPicked: (day: string) => void;
  month: Month;
  setMonth: (month: Month) => void;
};

// El ref de la tabla lo crea la web y lo pasa: así el objeto que devuelve no lleva un ref (lo exige el React Compiler)
export function useCalendarKeys(grid: RefObject<HTMLElement | null>, { picked, setPicked, month, setMonth }: Options) {
  const pending = useRef<string | null>(null);
  const tab = tabbableDay(picked, month);

  // tras moverse con el teclado, el foco sigue al día nuevo (también si cambió el mes y la tabla se volvió a dibujar)
  useEffect(() => {
    if (!pending.current) return;
    grid.current?.querySelector<HTMLElement>(`[data-day="${pending.current}"]`)?.focus();
    pending.current = null;
  });

  return {
    tabIndex: (day: string) => (day === tab ? 0 : -1),
    onKeyDown: (e: KeyboardEvent) => {
      const next = calendarKey(e.key, tab, month);
      if (!next) return;
      e.preventDefault();
      if (!inMonth(next, month)) setMonth(monthOf(next));
      setPicked(next);
      pending.current = next;
    },
  };
}
