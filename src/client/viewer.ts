// Visor de imágenes: todo el comportamiento, nada del aspecto. La web pone su <dialog>, sus botones y su CSS.
//
//   const v = useViewer();
//   <dialog className="mi-visor" {...v.dialogProps}>
//     <h2>{v.caption}</h2> <button onClick={v.close}>Close</button>
//     <div {...v.swipeProps}>{v.src && <img key={v.src} src={v.src} alt={v.caption} />}</div>
//     {v.many && <button onClick={v.prev}>←</button>}
//   </dialog>
//
// Abre con cualquier botón que tenga los atributos de view() (también los de server components). Hace: flechas del
// teclado, swipe en táctil, clic fuera para cerrar (closedby y su respaldo para Safari), precarga de las de al lado,
// desplazar la miniatura actual a la vista ([aria-current="true"] dentro del dialog) y devolver el foco al cerrar.
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { keyStep, neighbours, readView, swipeStep, wrap, type Piece } from "../viewer";

export function useViewer() {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const startX = useRef<number | null>(null);
  const [list, setList] = useState<Piece[]>([]);
  const [i, setI] = useState(0);
  const go = (n: number) => setI(wrap(n, list.length));

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    const onClick = (e: MouseEvent) => {
      const t = (e.target as Element | null)?.closest?.<HTMLElement>("[data-view]");
      const v = t && readView(t.dataset);
      if (!t || !v) return;
      opener.current = t;
      setList(v.list);
      setI(v.i);
      if (!dlg.open) dlg.showModal();
    };
    // el foco vuelve a la pieza que se abrió, también al cerrar con Escape o clic fuera
    const onClose = () => {
      opener.current?.focus({ preventScroll: true });
      opener.current = null;
    };
    // Safari no tiene closedby="any": cerrar si se aprieta y se suelta fuera (un arrastre que termina fuera no cierra)
    const out = (e: globalThis.PointerEvent) => {
      const r = dlg.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let downOut = false;
    const onDown = (e: globalThis.PointerEvent) => (downOut = out(e));
    const onUp = (e: globalThis.PointerEvent) => downOut && out(e) && dlg.close();
    const fallback = !("closedBy" in HTMLDialogElement.prototype);

    document.addEventListener("click", onClick);
    dlg.addEventListener("close", onClose);
    if (fallback) {
      dlg.addEventListener("pointerdown", onDown);
      dlg.addEventListener("pointerup", onUp);
    }
    return () => {
      document.removeEventListener("click", onClick);
      dlg.removeEventListener("close", onClose);
      dlg.removeEventListener("pointerdown", onDown);
      dlg.removeEventListener("pointerup", onUp);
    };
  }, []);

  useEffect(() => {
    ref.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
    for (const n of neighbours(i, list.length)) new Image().src = list[n][0];
  }, [i, list]);

  const [src, caption] = list[i] ?? ["", ""];
  const many = list.length > 1;
  return {
    list,
    i,
    src,
    caption,
    many,
    go,
    next: () => go(i + 1),
    prev: () => go(i - 1),
    close: () => ref.current?.close(),
    // closedby va como prop suelta: React la pasa al HTML aunque sus tipos todavía no la conozcan
    dialogProps: {
      ref,
      closedby: "any" as const,
      onKeyDown: (e: KeyboardEvent) => {
        const step = keyStep(e.key);
        if (!many || !step) return;
        e.preventDefault();
        go(i + step);
      },
    },
    // en el contenedor de la imagen: el ratón no arrastra (las imágenes se arrastran solas), solo táctil y lápiz
    swipeProps: {
      onPointerDown: (e: PointerEvent) => {
        startX.current = e.pointerType === "mouse" ? null : e.clientX;
      },
      onPointerUp: (e: PointerEvent) => {
        if (startX.current == null || !many) return;
        const step = swipeStep(e.clientX - startX.current);
        startX.current = null;
        if (step) go(i + step);
      },
    },
  };
}
