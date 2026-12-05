// El panel avisa aquí al guardar: POST { tags: ["panel" | "reviews"] } con `Authorization: Bearer <PANEL_WEBHOOK_SECRET>`.
// Borra la caché de esas etiquetas: "panel" = lo que lee panelData(), "reviews" = las reseñas de la home (si las usas).
import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

const ALLOWED = ["panel", "reviews"];

// tiempo constante: timingSafeEqual exige el mismo largo, y un largo distinto ya es un no
const sameSecret = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export async function POST(req: Request) {
  const secret = process.env.PANEL_WEBHOOK_SECRET;
  if (!secret) return Response.json({ error: "not-configured" }, { status: 503 });
  const given = req.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  if (!sameSecret(given, secret)) return Response.json({ error: "unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const tags: unknown = body?.tags;
  if (!Array.isArray(tags) || !tags.length || !tags.every((t) => typeof t === "string" && ALLOWED.includes(t)))
    return Response.json({ error: "tags must be a non-empty list of: " + ALLOWED.join(", ") }, { status: 400 });

  const revalidated = Array.from(new Set(tags as string[]));
  // { expire: 0 }: el cambio se ve en la próxima visita, sin servir la copia vieja (Next 16 pide el 2.º argumento)
  for (const t of revalidated) revalidateTag(t, { expire: 0 });
  return Response.json({ ok: true, revalidated });
}
