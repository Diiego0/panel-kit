"use client";

import { useEffect } from "react";

// Vista previa de colores en vivo cuando la web se abre dentro del panel (NEXT_PUBLIC_PANEL_URL): el panel manda
// { type: "panel:colors", colors } por postMessage y aquí se aplican como variables CSS --c-<clave> (en formato
// "R G B", para usar con rgb(var(--c-primary) / 0.2)). Solo en este navegador, sin guardar nada. No hace nada
// fuera de un iframe ni con mensajes que no vengan del panel.
const KEYS = ["background", "surface", "text", "textSoft", "primary", "primarySoft", "secondary", "secondarySoft", "accent", "border", "ink"];
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase()); // textSoft → text-soft
const rgb = (hex: string) => {
  const h = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1); // #abc → aabbcc
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(" ");
};

export default function PanelPreview() {
  useEffect(() => {
    if (window.parent === window) return;
    let origin: string;
    try {
      origin = new URL(process.env.NEXT_PUBLIC_PANEL_URL!).origin;
    } catch {
      return;
    }
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== origin || e.source !== window.parent) return;
      if (e.data?.type !== "panel:colors" || typeof e.data.colors !== "object" || !e.data.colors) return;
      for (const k of KEYS) {
        const v = e.data.colors[k];
        if (typeof v === "string" && HEX.test(v)) document.documentElement.style.setProperty(`--c-${kebab(k)}`, rgb(v));
      }
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: "panel:ready" }, origin); // el panel responde con los colores actuales
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return null;
}
