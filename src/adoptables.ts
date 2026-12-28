// Módulo "Adoptables": personajes a la venta. Solo lógica; cada web los dibuja a su manera.
//
//   const items = adoptableItems(sections.adoptables, vgenDelPerfil);
//
// Los adoptados y reservados también vienen (con adoptUrl null): la web decide si los muestra.
import type { Adoptables } from "./types";

// repetida de contact.ts: las webs compilan este código y no aceptan importar "./x.ts" (lo que node --test exige)
const https = (u: string) => /^https:\/\/[^\s"'<>]+$/.test(u);

export type AdoptableItem = Omit<Adoptables["items"][number], "images"> & {
  images: string[];
  /** Su nombre, o "adoptable N" según su lugar en el panel. */
  label: string;
  /** Único en la lista, para su enlace propio (/adoptables/<slug>). Sin nombre o con uno repetido depende de su lugar: cambia al reordenar. */
  slug: string;
  /** Dónde adoptarlo: su enlace o `fallbackUrl`. null si ya no está disponible o no hay enlace. */
  adoptUrl: string | null;
};

// null = módulo apagado (la web no dibuja la sección)
export function adoptableItems(adoptables?: Adoptables, fallbackUrl = ""): AdoptableItem[] | null {
  if (!adoptables) return null;
  const used = new Set<string>();
  return (adoptables.items ?? []).map((a, i) => {
    const label = a.name?.trim() || `adoptable ${i + 1}`;
    // sin letras latinas (ej. "ねこ") usa "adoptable-N"
    const base = label.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `adoptable-${i + 1}`;
    let slug = base;
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
    used.add(slug);
    return {
      ...a, label, slug,
      images: (a.images ?? []).filter((src): src is string => !!src),
      adoptUrl: a.status === "available" ? [a.link ?? "", fallbackUrl].find(https) ?? null : null,
    };
  });
}
