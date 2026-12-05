import { test } from "node:test";
import assert from "node:assert/strict";
import { keyStep, neighbours, readView, swipeStep, view, wrap, type Piece } from "../src/viewer.ts";

const list: Piece[] = [["/a.jpg", "A"], ["/b.jpg", "B"], ["/c.jpg", "C"]];

test("wrap da la vuelta en los dos sentidos", () => {
  assert.equal(wrap(3, 3), 0);
  assert.equal(wrap(-1, 3), 2);
  assert.equal(wrap(-4, 3), 2);
  assert.equal(wrap(5, 0), 0);
});

test("view() y readView() van y vuelven", () => {
  const attrs = view(list, 2);
  assert.deepEqual(readView({ view: attrs["data-view"], i: String(attrs["data-i"]) }), { list, i: 2 });
});

test("readView rechaza lo que no es una lista de [imagen, pie]", () => {
  assert.equal(readView({ view: "no es json" }), null);
  assert.equal(readView({ view: "[]" }), null);
  assert.equal(readView({ view: JSON.stringify([["/a.jpg"]]) }), null);
  assert.equal(readView({ view: JSON.stringify({ src: "/a.jpg" }) }), null);
  assert.equal(readView({}), null);
});

test("readView ajusta un índice fuera de rango o inválido", () => {
  assert.equal(readView({ view: JSON.stringify(list), i: "7" })?.i, 1);
  assert.equal(readView({ view: JSON.stringify(list), i: "x" })?.i, 0);
});

test("teclas: solo las flechas izquierda y derecha mueven", () => {
  assert.equal(keyStep("ArrowRight"), 1);
  assert.equal(keyStep("ArrowLeft"), -1);
  assert.equal(keyStep("ArrowUp"), 0);
  assert.equal(keyStep("Enter"), 0);
});

test("swipe: menos de 50 px no mueve; hacia la izquierda pasa a la siguiente", () => {
  assert.equal(swipeStep(-49), 0);
  assert.equal(swipeStep(49), 0);
  assert.equal(swipeStep(-50), 1);
  assert.equal(swipeStep(80), -1);
});

test("neighbours: las de al lado, sin repetir ni incluir la actual", () => {
  assert.deepEqual(neighbours(0, 3), [2, 1]);
  assert.deepEqual(neighbours(1, 2), [0]);
  assert.deepEqual(neighbours(0, 1), []);
  assert.deepEqual(neighbours(0, 0), []);
});
