// Lee los datos de la web desde el panel (GET /api/public/<sitio>). Pensado para server components, layouts,
// generateMetadata y route handlers: nunca tira error a la página. Sin PANEL_URL / PANEL_SITE_ID, o si el panel
// no responde, devuelve el `fallback` que le pases (o null), y avisa en el log del servidor.
//
//   const panel = await panelData();            // PanelSite | null
//   const panel = await panelData(LOCAL_DATA);  // PanelSite | typeof LOCAL_DATA
//
// Caché: 10 min por tiempo y al instante cuando el panel avisa a /api/panel-revalidate (etiqueta "panel").
import { cache } from "react";
import type { PanelSite } from "./types";

const base = () => process.env.PANEL_URL?.replace(/\/+$/, "");
const site = () => process.env.PANEL_SITE_ID;

// ¿esta web está conectada al panel? (útil para decidir si mostrar la parte que solo existe con el panel)
export const panelConfigured = () => !!(base() && site());

// `cache` de React: un solo pedido por visita aunque lo llamen el layout, la página y generateMetadata.
// (La caché entre visitas es la de `fetch`, más abajo.)
const read = cache(async (): Promise<PanelSite | null> => {
  if (!panelConfigured()) return null;
  try {
    const res = await fetch(`${base()}/api/public/${encodeURIComponent(site()!)}`, {
      next: { tags: ["panel", "reviews"], revalidate: 600 }, // "reviews": el panel lo avisa al aprobar una reseña
      signal: AbortSignal.timeout(5000), // un panel lento no puede colgar la página
    });
    if (!res.ok) throw new Error(`el panel respondió ${res.status}`);
    const data = await res.json();
    if (!data || typeof data.sections !== "object") throw new Error("la respuesta del panel no tiene la forma esperada");
    return data as PanelSite;
  } catch (e) {
    console.error("[panel] no se pudo leer el panel, se usa el respaldo:", e);
    return null;
  }
});

export async function panelData(): Promise<PanelSite | null>;
export async function panelData<F>(fallback: F): Promise<PanelSite | F>;
export async function panelData<F>(fallback: F | null = null) {
  return (await read()) ?? fallback;
}
