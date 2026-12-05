// src/reviews.ts: junta las reseñas copiadas con las de Entregas.
import test from "node:test";
import assert from "node:assert/strict";
import { allReviews } from "../src/reviews.ts";

const resenas = (items: any[]) => ({ title: "", subtitle: "", items });

test("apagado: null; prendido sin nada: vacío", () => {
  assert.equal(allReviews(undefined, { shown: [], average: 0, count: 0 }), null);
  assert.deepEqual(allReviews(resenas([])), { shown: [], average: 0, count: 0 });
});

test("junta las dos, de la más nueva a la más vieja, y promedia todas", () => {
  const r = allReviews(
    resenas([
      { name: "Ana", hearts: 5, text: "linda", date: "2026-11-02", source: "VGen" },
      { name: "", hearts: 5, text: "sin nombre: no cuenta", date: "2026-11-03", source: "VGen" },
      { name: "Cy", hearts: 2, text: "  ", date: "2026-11-04", source: "VGen" }, // sin texto: cuenta, no se muestra
    ]),
    // 3 llegaron por la web (promedio 4), una aprobada para mostrar
    { shown: [{ name: "Bo", hearts: 4, text: "ok", date: "2026-11-05T10:00:00Z" }], average: 4, count: 3 },
  )!;
  assert.deepEqual(r.shown.map((x) => [x.name, x.source, x.date]), [["Bo", "", "2026-11-05T10:00:00Z"], ["Ana", "VGen", "2026-11-02T12:00:00Z"]]);
  assert.equal(r.count, 5);
  assert.equal(r.average, (4 * 3 + 5 + 2) / 5);
});
