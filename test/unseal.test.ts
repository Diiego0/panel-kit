import { test } from "node:test";
import assert from "node:assert/strict";
import { typeOf, unseal } from "../src/unseal.ts";

// El mismo archivo de prueba está en panel-sitios (lib/art.test.ts), que es quien los arma
const SEALED = "ffd8ffd985ace4c4ac0d2f000030390000000741525431";

test("ordena lo que selló el panel", () => {
  const art = unseal(Uint8Array.from(Buffer.from(SEALED, "hex")))!;
  assert.deepEqual([...art], [0xff, 0xd8, 1, 2, 3, 4, 5]);
  assert.equal(typeOf(art), "image/jpeg");
});

test("una imagen normal, cortada o con un largo imposible no se abre", () => {
  const ok = Uint8Array.from(Buffer.from(SEALED, "hex"));
  assert.equal(unseal(new Uint8Array()), null);
  assert.equal(unseal(Uint8Array.from([0xff, 0xd8, 0xff, 0xd9])), null);
  assert.equal(unseal(ok.subarray(0, -1)), null);
  const long = ok.slice();
  long[long.length - 8] = 0xff;
  assert.equal(unseal(long), null);
});
