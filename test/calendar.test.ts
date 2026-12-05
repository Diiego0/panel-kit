import { test } from "node:test";
import assert from "node:assert/strict";
import { calendarKey, inMonth, monthOf, tabbableDay } from "../src/calendar.ts";

const dec = { y: 2026, m: 11 }; // diciembre 2026

test("flechas: ±1 día y ±1 semana", () => {
  assert.equal(calendarKey("ArrowRight", "2026-12-04", dec), "2026-12-05");
  assert.equal(calendarKey("ArrowLeft", "2026-12-04", dec), "2026-12-03");
  assert.equal(calendarKey("ArrowDown", "2026-12-04", dec), "2026-12-11");
  assert.equal(calendarKey("ArrowUp", "2026-12-04", dec), "2026-11-27");
});

test("las flechas cruzan de mes y de año", () => {
  assert.equal(calendarKey("ArrowRight", "2026-12-31", dec), "2027-01-01");
  assert.equal(calendarKey("ArrowLeft", "2026-03-01", { y: 2026, m: 2 }), "2026-02-28");
  assert.equal(calendarKey("ArrowDown", "2028-02-25", { y: 2028, m: 1 }), "2028-03-03"); // 2028 es bisiesto
});

test("Inicio y Fin: primer y último día del mes que se ve", () => {
  assert.equal(calendarKey("Home", "2026-12-17", dec), "2026-12-01");
  assert.equal(calendarKey("End", "2026-12-17", dec), "2026-12-31");
  assert.equal(calendarKey("End", "2028-02-10", { y: 2028, m: 1 }), "2028-02-29");
});

test("otras teclas no mueven", () => {
  assert.equal(calendarKey("Enter", "2026-12-04", dec), null);
  assert.equal(calendarKey("a", "2026-12-04", dec), null);
});

test("tabbableDay: el elegido si está en el mes; si no, el 1", () => {
  assert.equal(tabbableDay("2026-12-09", dec), "2026-12-09");
  assert.equal(tabbableDay("2026-11-30", dec), "2026-12-01");
  assert.equal(tabbableDay(null, { y: 2027, m: 0 }), "2027-01-01");
});

test("monthOf e inMonth", () => {
  assert.deepEqual(monthOf("2027-01-15"), { y: 2027, m: 0 });
  assert.equal(inMonth("2026-12-31", dec), true);
  assert.equal(inMonth("2027-12-01", dec), false);
});
