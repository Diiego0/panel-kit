// src/adoptables.ts: nombre, enlace propio y dónde adoptar cada uno.
import test from "node:test";
import assert from "node:assert/strict";
import { adoptableItems } from "../src/adoptables.ts";

const section = (items: any[]) => ({ title: "", subtitle: "", howTo: "", currency: "USD", items });
const VGEN = "https://vgen.co/momo";

test("apagado: null; prendido sin nada: vacío", () => {
  assert.equal(adoptableItems(undefined, VGEN), null);
  assert.deepEqual(adoptableItems(section([])), []);
});

test("slug único y sin acentos; sin nombre o sin letras latinas usa su lugar", () => {
  const items = adoptableItems(section([{ name: "Luna" }, { name: "Luna 2" }, { name: " Luna " }, { name: "Ñandú!" }, { name: "ねこ" }, { name: "" }]))!;
  assert.deepEqual(items.map((a) => a.slug), ["luna", "luna-2", "luna-3", "nandu", "adoptable-5", "adoptable-6"]);
  assert.deepEqual(items.map((a) => a.label), ["Luna", "Luna 2", "Luna", "Ñandú!", "ねこ", "adoptable 6"]);
});

test("adoptUrl: su enlace, si no el de respaldo, y solo si está disponible", () => {
  const url = (item: object, fallback?: string) => adoptableItems(section([item]), fallback)![0].adoptUrl;
  assert.equal(url({ status: "available", link: "https://toyhou.se/1" }, VGEN), "https://toyhou.se/1");
  assert.equal(url({ status: "available", link: "" }, VGEN), VGEN);
  assert.equal(url({ status: "available", link: "javascript:alert(1)" }), null);
  assert.equal(url({ status: "reserved", link: "https://toyhou.se/1" }, VGEN), null);
  assert.equal(url({ status: "adopted", link: "https://toyhou.se/1" }, VGEN), null);
});

test("quita los dibujos vacíos y aguanta datos sin images", () => {
  const items = adoptableItems(section([{ name: "a", images: ["/a.png", null] }, { name: "b" }]))!;
  assert.deepEqual(items.map((a) => a.images), [["/a.png"], []]);
});
