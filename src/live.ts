// Módulo "Aviso del stream": ¿está en vivo en YouTube? GET /api/live → { live, title?, url? }.
// Lee la página /live de su canal (el del módulo en el panel): mientras transmite apunta al stream y su
// liveBroadcastDetails dice "isLiveNow":true. Sin claves de YouTube. Nunca tira error: ante cualquier falla, live:false.
// shortcut: lee la página de YouTube, no su API; si YouTube la cambia, responde "no está en vivo" hasta ajustarlo aquí.
// La función tiene que correr en EE. UU. (la región por defecto de Vercel): desde Europa YouTube pide consentimiento.
import { unstable_cache } from "next/cache";
import { panelData } from "./data";

type Live = { live: boolean; title?: string; url?: string };
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";
const OFF: Live = { live: false };
const decode = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

// La ruta del canal (/@usuario, /channel/ID…) o null. Solo se le pregunta a YouTube, venga lo que venga.
function channelPath(link: string | undefined): string | null {
  if (!link) return null;
  try {
    const u = new URL(link);
    if (u.protocol !== "https:" || !/^(www\.|m\.)?youtube\.com$/.test(u.hostname)) return null;
    const path = u.pathname.replace(/\/+$/, "");
    return /^\/(@[^/]+|channel\/[\w-]+|c\/[^/]+|user\/[^/]+)$/.test(path) ? path : null;
  } catch {
    return null;
  }
}

// 2 minutos en caché por canal. Se guarda la respuesta chica, no la página: una página en vivo pesa ~1,7 MB y no
// cabe en la caché de fetch de Next (2 MB en base64), así que justo en vivo se volvería a pedir en cada visita.
const check = unstable_cache(
  async (path: string): Promise<Live> => {
    try {
      const res = await fetch(`https://www.youtube.com${path}/live`, {
        headers: { "user-agent": UA, "accept-language": "en" },
        signal: AbortSignal.timeout(6000),
        cache: "no-store",
      });
      if (!res.ok) return OFF;
      const html = await res.text();
      const video = html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})"/)?.[1];
      // un stream programado también tiene enlace a un video; solo este dato dice que está al aire ahora
      if (!video || !html.includes('"liveBroadcastDetails":{"isLiveNow":true')) return OFF;
      const title = html.match(/<meta name="title" content="([^"]*)"/)?.[1];
      return { live: true, title: title ? decode(title) : undefined, url: `https://www.youtube.com/watch?v=${video}` };
    } catch {
      return OFF;
    }
  },
  ["yt-live"],
  { revalidate: 120 },
);

export async function GET() {
  const path = channelPath((await panelData())?.sections.stream?.channel);
  return Response.json(path ? await check(path) : OFF, {
    headers: { "cache-control": "public, s-maxage=120, stale-while-revalidate=300" },
  });
}
