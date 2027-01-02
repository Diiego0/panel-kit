// Un dibujo "sellado" es un solo archivo con dos versiones, y su dirección termina en .art.<ext>:
//   [copia con la firma fuerte, una imagen normal][el dibujo que se ve en la web, revuelto][semilla][largo]["ART1"]
// Cualquier programa que abra, guarde o enlace el archivo ve la copia; ArtGuard ordena la otra y la muestra.
// Lo arma seal() en panel-sitios (lib/art.ts): si cambia el formato, cambia en los dos.
// No es un secreto: quien lea este código puede ordenarlo. Frena el "guardar imagen" y a los robots que bajan archivos.
const TAIL = 12;

export function unseal(file: Uint8Array): Uint8Array<ArrayBuffer> | null {
  const view = new DataView(file.buffer, file.byteOffset, file.byteLength);
  const end = file.length - TAIL;
  if (end < 0 || view.getUint32(end + 8) !== 0x41525431) return null; // "ART1"
  const len = view.getUint32(end + 4);
  if (!len || len > end) return null;
  const art = file.slice(end - len, end);
  let s = view.getUint32(end);
  for (let i = 0; i < len; i++) {
    if (i % 4 === 0) {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
    }
    art[i] ^= s >>> ((i % 4) * 8);
  }
  return art;
}

// Safari no adivina el tipo de un Blob: se lee del primer byte
const TYPES: Record<number, string> = { 0xff: "image/jpeg", 0x89: "image/png", 0x47: "image/gif", 0x52: "image/webp" };
export const typeOf = (art: Uint8Array) => TYPES[art[0]] ?? "image/avif";
