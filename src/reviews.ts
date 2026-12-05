// Módulo "Reseñas": las copiadas en el panel (VGen u otro lado) + las que aprueban sus clientes (con Entregas,
// vienen en `reviews` de /api/public). Junta las dos, de la más nueva a la más vieja, y saca el promedio de todas.
import type { PanelSite, Resenas } from "./types";

export type Review = { name: string; hearts: number; text: string; date: string; source: string };
export type Reviews = { shown: Review[]; average: number; count: number };

// una fecha sin hora (las copiadas) a mediodía: a medianoche UTC, en América un día 1 se ve como el mes anterior
const noon = (d: string) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T12:00:00Z` : d);

// null = módulo apagado (la web no dibuja la sección)
export function allReviews(resenas?: Resenas, site?: PanelSite["reviews"]): Reviews | null {
  if (!resenas) return null;
  // todas las copiadas cuentan para el promedio; solo las que tienen texto se muestran (como en VGen)
  const copied: Review[] = (Array.isArray(resenas.items) ? resenas.items : [])
    .filter((r) => r.name && r.hearts && r.date)
    .map((r) => ({ name: r.name, hearts: Math.min(5, Math.max(1, r.hearts!)), text: (r.text ?? "").trim(), date: noon(r.date!), source: r.source ?? "" }));
  const siteCount = site?.count ?? 0;
  const count = siteCount + copied.length;
  return {
    shown: [...(site?.shown ?? []).map((r) => ({ ...r, source: "" })), ...copied.filter((r) => r.text)].sort((a, b) => b.date.localeCompare(a.date)),
    // las de la web pesan por su cantidad (su promedio cuenta también las no mostradas), las copiadas una por una
    average: count ? ((site?.average ?? 0) * siteCount + copied.reduce((n, r) => n + r.hearts, 0)) / count : 0,
    count,
  };
}
