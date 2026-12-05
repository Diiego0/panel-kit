import { test } from "node:test";
import assert from "node:assert/strict";
import { option } from "../src/options.ts";

const panel = { options: { resenas: { likes: true, max: 3, tono: "rosa" } } };

test("option devuelve lo guardado si es del tipo del respaldo", () => {
  assert.equal(option(panel, "resenas", "likes", false), true);
  assert.equal(option(panel, "resenas", "max", 10), 3);
  assert.equal(option(panel, "resenas", "tono", "gris"), "rosa");
});

test("option devuelve el respaldo si falta algo o el tipo no coincide", () => {
  assert.equal(option(null, "resenas", "likes", false), false);
  assert.equal(option({}, "resenas", "likes", false), false);
  assert.equal(option(panel, "entregas", "marca", true), true);
  assert.equal(option(panel, "resenas", "likes", "no"), "no"); // guardado boolean, se pide string
});

test("el tipo es el de la opción, no el literal del respaldo (lo revisa tsc)", () => {
  const likes: boolean = option(panel, "resenas", "likes", false);
  const max: number = option(panel, "resenas", "max", 10);
  const tono: string = option(panel, "resenas", "tono", "gris");
  if (likes) assert.equal(likes, true); // con el literal `false`, tsc marcaría esta rama como imposible
  assert.equal(max + tono.length, 7);
});
