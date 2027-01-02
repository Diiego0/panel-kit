// Protección contra robots que juntan arte para entrenar IA y contra copiadores de webs. Va en next.config de la web:
//
//   import { shield } from "panel-kit/shield";
//   export default shield(nextConfig);
//
// Hace dos cosas en TODAS las rutas, también en las imágenes de public/: avisa "no usar para IA" (cabeceras) y
// responde 403 a los robots de la lista. Necesita la ruta src/app/api/no-ai/route.ts (ver no-ai.ts).
// Frena a los que dicen quiénes son; el que se hace pasar por un navegador entra igual (para eso, Vercel → Firewall).
// Es .js y no .ts porque next.config lo carga Node directo, y Node no lee TypeScript dentro de node_modules.

// Los que entrenan. Los buscadores con IA que traen visitas (OAI-SearchBot, PerplexityBot, Claude-SearchBot…) y las
// tarjetas de las redes (facebookexternalhit, Twitterbot, Discordbot) NO van: sin ellos no se ve el link compartido.
// Los "-Extended" son nombres que solo existen en robots.txt: el 403 no los ve, los frena robots.ts.
export const AI_BOTS = [
  "GPTBot", "ClaudeBot", "anthropic-ai", "Google-Extended", "Applebot-Extended", "CCBot", "Bytespider", "Amazonbot",
  "Meta-ExternalAgent", "FacebookBot", "cohere-ai", "cohere-training-data-crawler", "Diffbot", "ImagesiftBot",
  "Omgilibot", "omgili", "Webzio-Extended", "Timpibot", "PanguBot", "AI2Bot", "DeepSeekBot", "TikTokSpider", "Claude-Web",
  "GoogleOther", "img2dataset",
];

// Programas que bajan una web o una galería completa
const COPIERS = ["HTTrack", "Wget", "WebCopier", "WebZIP", "SiteSnagger", "gallery-dl", "Scrapy", "python-requests", "aiohttp"];

// Next compara `has` distinguiendo mayúsculas, y Meta (por ejemplo) se anuncia en minúsculas
const anyCase = (s) => s.replace(/[a-z]/gi, (c) => `[${c.toLowerCase()}${c.toUpperCase()}]`);
export const BLOCKED_UA = `.*(${[...AI_BOTS, ...COPIERS].map(anyCase).join("|")}).*`;

// /api/ queda fuera (ahí llama el panel) y robots.txt también (el robot tiene que poder leer que no puede entrar)
const BLOCK = {
  source: "/((?!api/|robots\\.txt$).*)",
  has: [{ type: "header", key: "user-agent", value: BLOCKED_UA }],
  destination: "/api/no-ai",
};

const NOTICE = {
  source: "/:path*",
  headers: [
    { key: "X-Robots-Tag", value: "noai, noimageai" },
    { key: "tdm-reservation", value: "1" }, // la reserva de minería de datos de la ley europea
  ],
};

export function shield(config = {}) {
  return {
    ...config,
    headers: async () => [...((await config.headers?.()) ?? []), NOTICE],
    rewrites: async () => {
      const own = (await config.rewrites?.()) ?? [];
      const r = Array.isArray(own) ? { afterFiles: own } : own; // una lista simple es lo mismo que afterFiles
      return { ...r, beforeFiles: [...(r.beforeFiles ?? []), BLOCK] };
    },
  };
}
