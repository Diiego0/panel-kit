// Visor de imágenes, la parte sin navegador: qué se abre y a dónde se mueve. El hook está en client/viewer.ts.
// Cualquier botón con los atributos de view() abre el visor, también los que dibuja un server component (sin JS propio).

export type Piece = [src: string, caption: string];

// Atributos que hacen que un botón abra el visor: la lista de [imagen, pie] y desde cuál empezar
export const view = (list: Piece[], i = 0) => ({ "data-view": JSON.stringify(list), "data-i": i });

// Lee lo que dejó view() en un elemento; null si no es una lista válida (el atributo lo puede tocar cualquiera)
export function readView(data: { view?: string; i?: string }): { list: Piece[]; i: number } | null {
  try {
    const list: unknown = JSON.parse(data.view ?? "");
    if (!Array.isArray(list) || !list.length) return null;
    if (!list.every((p) => Array.isArray(p) && typeof p[0] === "string" && typeof p[1] === "string")) return null;
    const i = Number(data.i) || 0;
    return { list: list as Piece[], i: wrap(i, list.length) };
  } catch {
    return null;
  }
}

// Índice dentro de la lista, dando la vuelta en los dos sentidos
export const wrap = (n: number, len: number) => (len ? ((n % len) + len) % len : 0);

// Tecla → paso (+1, -1) o 0 si no mueve
export const keyStep = (key: string) => (key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : 0);

// Arrastre horizontal en px → paso. Arrastrar hacia la izquierda pasa a la siguiente, como en un móvil.
export const SWIPE_MIN = 50;
export const swipeStep = (dx: number, min = SWIPE_MIN) => (Math.abs(dx) < min ? 0 : dx < 0 ? 1 : -1);

// Las imágenes de al lado, para precargarlas mientras se mira esta (sin repetir ni incluir la actual)
export function neighbours(i: number, len: number): number[] {
  if (len < 2) return [];
  return [...new Set([wrap(i - 1, len), wrap(i + 1, len)])].filter((n) => n !== i);
}
