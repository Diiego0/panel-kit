"use client";
// Quita el "guardar imagen" de todas las imágenes de la web: clic derecho, toque largo y arrastrar al escritorio.
// Va una vez en el layout: <ArtGuard />. No toca el texto ni cambia nada que se vea.
// Una imagen que es enlace también pierde el menú ("abrir en otra pestaña"): Ctrl+clic y la rueda siguen sirviendo.
// Es un freno, no un candado: una captura de pantalla siempre se puede (por eso las imágenes van firmadas y chicas).
import { useEffect } from "react";

const stop = (e: Event) => {
  if ((e.target as Element | null)?.closest?.("img, picture")) e.preventDefault();
};

export default function ArtGuard() {
  useEffect(() => {
    document.addEventListener("contextmenu", stop);
    document.addEventListener("dragstart", stop);
    return () => {
      document.removeEventListener("contextmenu", stop);
      document.removeEventListener("dragstart", stop);
    };
  }, []);
  // iPhone no avisa el toque largo con contextmenu: solo se apaga por CSS
  return <style>{"img{-webkit-touch-callout:none}"}</style>;
}
