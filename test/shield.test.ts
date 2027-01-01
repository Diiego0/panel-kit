import { test } from "node:test";
import assert from "node:assert/strict";
import { AI_BOTS, BLOCKED_UA, shield } from "../src/shield.js";
import { GET } from "../src/no-ai.ts";
import { robots } from "../src/robots.ts";

const blocked = (ua: string) => new RegExp(`^${BLOCKED_UA}$`).test(ua); // así lo compara Next

test("bloquea a los que entrenan y a los copiadores, sin importar mayúsculas", () => {
  for (const ua of [
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)",
    "meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)",
    "Mozilla/5.0 (compatible; Bytespider; spider-feedback@bytedance.com)",
    "Mozilla/4.5 (compatible; HTTrack 3.0x; Windows 98)",
    "python-requests/2.32.3",
  ]) assert.equal(blocked(ua), true, ua);
});

test("deja pasar a personas, buscadores, tarjetas de redes y asistentes que traen visitas", () => {
  for (const ua of [
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 (compatible; Applebot/0.1; +http://www.apple.com/go/applebot)",
    "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
    "Twitterbot/1.0",
    "Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)",
    "Mozilla/5.0 (compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)",
    "node",
  ]) assert.equal(blocked(ua), false, ua);
});

test("shield conserva lo que la web ya tenía", async () => {
  const mine = { source: "/a", destination: "/b" };
  const head = { source: "/x", headers: [{ key: "a", value: "b" }] };
  const c = shield({ reactStrictMode: true, rewrites: async () => [mine], headers: async () => [head] });
  assert.equal(c.reactStrictMode, true);
  const r = (await c.rewrites!()) as { beforeFiles: { destination: string }[]; afterFiles: unknown[] };
  assert.deepEqual(r.afterFiles, [mine]);
  assert.equal(r.beforeFiles.at(-1)!.destination, "/api/no-ai");
  assert.deepEqual((await c.headers!())[0], head);

  const obj = (await shield({ rewrites: async () => ({ beforeFiles: [mine], fallback: [mine] }) }).rewrites!()) as Record<string, unknown[]>;
  assert.deepEqual([obj.beforeFiles.length, obj.beforeFiles[0], obj.fallback], [2, mine, [mine]]);
});

test("el bloqueo es 403 y nunca queda en caché; robots.txt lista a los mismos", () => {
  const res = GET();
  assert.equal(res.status, 403);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.deepEqual((robots().rules as { userAgent: string | string[] }[])[0].userAgent, AI_BOTS);
});
