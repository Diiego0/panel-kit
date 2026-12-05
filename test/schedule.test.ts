// src/schedule.ts: queue activa, días libres y semanas del mes.
import test from "node:test";
import assert from "node:assert/strict";
import { activeQueue, dayInfo, monthWeeks, stepOf } from "../src/schedule.ts";

const c = (stage: string): any => ({ client: "a", type: "Icon", stage, due: null, month: "2026-12" });

test("la queue deja fuera las entregadas (y etapas raras)", () => {
  assert.deepEqual(activeQueue([c("sketch"), c("delivered"), c("otra"), c("waiting-payment")]).map((x) => x.stage), ["sketch", "waiting-payment"]);
  assert.equal(stepOf(c("color")), 4);
});

test("días: trabajo, libre con nota, y fin de semana libre salvo que se trabaje", () => {
  const info = dayInfo(
    [
      { day: "2026-12-05", activities: [{ client: "", text: "Sketch" }], dayOff: false, note: "" }, // sábado con trabajo
      { day: "2026-12-08", activities: [], dayOff: true, note: "" },
    ],
    { weekendsOff: true },
  );
  assert.deepEqual(info("2026-12-05"), { activities: [{ client: "", text: "Sketch" }], off: undefined });
  assert.equal(info("2026-12-06").off, "Weekend");
  assert.equal(info("2026-12-08").off, "Day off");
  assert.equal(info("2026-12-09").off, undefined);
  assert.equal(dayInfo([], { weekendsOff: false })("2026-12-06").off, undefined);
});

test("semanas del mes, lunes primero", () => {
  const w = monthWeeks(2026, 11); // diciembre 2026: el 1 es martes
  assert.deepEqual(w[0], [null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
  assert.equal(w.flat().filter(Boolean).length, 31);
  assert.ok(w.every((row) => row.length === 7));
});
