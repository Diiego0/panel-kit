import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KIT_VERSION, manifest, manifestBody } from "../src/manifest.ts";

test("KIT_VERSION es la versión de package.json", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(KIT_VERSION, pkg.version);
});

test("manifestBody ordena, quita repetidos y vacíos", () => {
  assert.deepEqual(manifestBody(["perfil", "galeria", "perfil", " ", " tos "]), { modules: ["galeria", "perfil", "tos"], kit: KIT_VERSION });
});

test("GET responde 200 con JSON y caché pública de 5 minutos", async () => {
  const res = manifest(["servicios", "galeria"])();
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "public, max-age=300");
  assert.deepEqual(await res.json(), { modules: ["galeria", "servicios"], kit: KIT_VERSION });
});
