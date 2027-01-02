"use client";
// Protege las imágenes de toda la web. Va una vez en el layout: <ArtGuard />. Hace dos cosas:
// 1. Quita el "guardar imagen": clic derecho, toque largo y arrastrar al escritorio.
// 2. Los dibujos sellados (dirección .art.<ext>, ver unseal.ts) se ven con la firma suave, pero el <img> sigue
//    apuntando al archivo con la firma fuerte: eso es lo que se llevan al guardar, enlazar o bajar la página.
// Una imagen que es enlace también pierde el menú ("abrir en otra pestaña"): Ctrl+clic y la rueda siguen sirviendo.
// Es un freno, no un candado: una captura de pantalla siempre se puede (por eso lo que se ve también va firmado).
import { useEffect } from "react";
import { typeOf, unseal } from "../unseal";

const stop = (e: Event) => {
  if ((e.target as Element | null)?.closest?.("img, picture")) e.preventDefault();
};

// La dirección del archivo sellado, o null si es una imagen normal. next/image lo achica y le quita la parte
// revuelta: ahí se busca el archivo original.
function sealedUrl(img: HTMLImageElement) {
  let url = new URL(img.currentSrc || img.src, location.href);
  if (url.pathname.endsWith("/_next/image")) url = new URL(url.searchParams.get("url") ?? "", location.href);
  return /\.art\.\w+$/.test(url.pathname) ? url.href : null;
}

const opened = new Map<string, Promise<string>>(); // archivo → blob: del dibujo ya ordenado
function open(url: string) {
  let art = opened.get(url);
  if (!art) {
    // lo que ya bajó el <img>; si esa copia no trae el permiso para leerla (otro dominio), se pide de nuevo
    art = fetch(url, { cache: "force-cache" }).catch(() => fetch(url, { cache: "reload" })).then(async (res) => {
      const bytes = res.ok ? unseal(new Uint8Array(await res.arrayBuffer())) : null;
      if (!bytes) throw new Error(`no se pudo abrir ${url}`);
      const blob = URL.createObjectURL(new Blob([bytes], { type: typeOf(bytes) }));
      const ready = new Image(); // decodificado antes de mostrarlo: sin parpadeo
      ready.src = blob;
      await ready.decode();
      return blob;
    });
    art.catch(() => opened.delete(url)); // la próxima vez que aparezca, se intenta de nuevo
    opened.set(url, art);
  }
  return art;
}

// shortcut: object-fit se lee una vez, al cargar; releerlo si una web lo cambia según el ancho o al pasar el mouse
const SIZE: Record<string, string> = { fill: "100% 100%", cover: "cover", none: "auto" };
const own = new WeakMap<HTMLImageElement, string>(); // el object-position que la web puso en style="", para devolverlo
async function show(img: HTMLImageElement) {
  const url = sealedUrl(img);
  const art = url ? await open(url).catch(() => null) : null; // falló: queda a la vista la copia con firma fuerte
  if (sealedUrl(img) !== url) return; // cambió de imagen mientras tanto
  if (img.dataset.art) {
    for (const p of ["image", "size", "position", "repeat", "origin"]) img.style.removeProperty(`background-${p}`);
    img.style.objectPosition = own.get(img) ?? "";
  }
  if (art) {
    // el dibujo va de fondo del mismo <img>, con su mismo encuadre, y lo que trae el <img> se corre fuera de la vista
    const { objectFit, objectPosition } = getComputedStyle(img);
    const fits = objectFit === "scale-down" && img.naturalWidth <= img.clientWidth && img.naturalHeight <= img.clientHeight;
    own.set(img, img.style.objectPosition);
    Object.assign(img.style, {
      backgroundImage: `url("${art}")`, backgroundSize: fits ? "auto" : (SIZE[objectFit] ?? "contain"), backgroundPosition: objectPosition,
      backgroundRepeat: "no-repeat", backgroundOrigin: "content-box", objectPosition: "-99999px 0",
    });
  }
  img.dataset.art = art ? "on" : "";
}

// también cuando una imagen falla: si no, el dibujo anterior se quedaría en su lugar
const onLoad = (e: Event) => {
  if (e.target instanceof HTMLImageElement) show(e.target);
};

export default function ArtGuard() {
  useEffect(() => {
    document.addEventListener("contextmenu", stop);
    document.addEventListener("dragstart", stop);
    document.addEventListener("load", onLoad, true); // "load" y "error" no suben por la página: se escuchan de ida
    document.addEventListener("error", onLoad, true);
    for (const img of document.images) if (img.complete && img.naturalWidth) show(img);
    return () => {
      document.removeEventListener("contextmenu", stop);
      document.removeEventListener("dragstart", stop);
      document.removeEventListener("load", onLoad, true);
      document.removeEventListener("error", onLoad, true);
    };
  }, []);
  // iPhone no avisa el toque largo con contextmenu: solo se apaga por CSS.
  // Un dibujo sellado espera invisible hasta quedar ordenado; a los 3 s (sin JavaScript, sin conexión) sale la copia.
  return <style>{'img{-webkit-touch-callout:none}@keyframes kit-art{from{opacity:0}}img[src*=".art."]:not([data-art]){animation:kit-art 1ms 3s both}'}</style>;
}
