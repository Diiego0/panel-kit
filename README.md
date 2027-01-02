# panel-kit

Lo que comparten todas las webs del panel: los datos, la lógica y el comportamiento de cada módulo. **Sin estilos**:
cada web pone su HTML y su CSS, así que pueden verse completamente distintas y funcionar igual de bien.
Lo que se arregla aquí llega a todas al subir la versión.

Requiere Next.js 16 (App Router) y React 19.

## 1. Instalar

```bash
npm install github:Diiego0/panel-kit#v1.3.0
```

```ts
// next.config.ts: la librería va como código TypeScript, Next la compila como el tuyo
const nextConfig: NextConfig = {
  cacheComponents: false,          // panelData usa fetch con next.tags (el modelo sin Cache Components)
  transpilePackages: ["panel-kit"],
};
```

Las 4 variables (salen ya rellenas en `/admin/<sitio>` → "Conectar su web"; en `.env.local` y en Vercel):

```
PANEL_URL=https://<el panel>
NEXT_PUBLIC_PANEL_URL=https://<el panel>   # la lee el navegador; tras cambiarla, redeploy
PANEL_SITE_ID=<id del sitio>
PANEL_WEBHOOK_SECRET=<clave del sitio>    # secreta, solo en el servidor
```

## 2. Las tres rutas (una línea cada una)

```ts
// src/app/api/panel-revalidate/route.ts: el panel avisa aquí al guardar y la web se refresca al tiro
export { POST } from "panel-kit/revalidate";

// src/app/api/panel-manifest/route.ts: los módulos que esta web dibuja (el panel solo ofrece esos)
import { manifest } from "panel-kit/manifest";
export const GET = manifest(["perfil", "galeria", "servicios"]); // al integrar uno nuevo, súmalo aquí

// src/app/api/live/route.ts: solo si usa el módulo "Aviso del stream" (tiene que correr en EE. UU.)
export { GET } from "panel-kit/live";
```

### Opciones de módulo (que aparecen solas en el panel)

Si una web agrega algo configurable a un módulo (p. ej. "Permitir likes" en Reseñas), lo declara como segundo
argumento de `manifest`. El panel lo dibuja solo en la página de ese módulo, lo valida y lo guarda: no hay que
programar el panel.

```ts
export const GET = manifest(["perfil", "galeria", "resenas"], {
  resenas: {
    likes: { kind: "checkbox", label: "Permitir likes", default: false },
    orden: { kind: "select", label: "Orden", default: "new", options: [{ value: "new", label: "Nuevas primero" }, { value: "top", label: "Más likes" }] },
  },
});
```

Y la web lee lo elegido (con el respaldo si nunca se guardó o el panel no responde):

```ts
import { option } from "panel-kit";
const likes = option(panel, "resenas", "likes", false); // boolean
```

- Tipos: `checkbox`, `text` (`multiline`), `integer` (`min`, `max`), `select` (`options`), `color` (`#RRGGBB`).
  Todos aceptan `description` y `default`.
- Solo cuentan las opciones de módulos que la web también lista. Claves: `^[a-z][a-zA-Z0-9]{0,39}$`.
- Las ve quien puede abrir ese módulo en el panel: si el módulo está en "Solo yo", solo tú.
- Lo que la opción *hace* (el botón de like) se programa en la web, o aquí si sirve a todas.

## 3. Leer los datos (server components)

```tsx
import { panelData } from "panel-kit";

const panel = await panelData();          // PanelSite | null
const panel = await panelData(LOCAL);     // con respaldo: PanelSite | typeof LOCAL
const perfil = panel?.sections.perfil;    // undefined si el módulo está apagado
```

- Nunca tira error: sin variables, con el panel caído o lento (corta a los 5 s), devuelve el respaldo o `null`.
- Un solo pedido por visita aunque lo llamen el layout, la página y `generateMetadata`.
- Caché de 10 minutos y al instante cuando el panel avisa a `/api/panel-revalidate`.
- Una sección solo llega si su módulo está encendido. `queue` y `calendar` llegan con `schedule`, `colors` con
  `colores` y `shareImage` con `preview` (si eligió una).
- Datos guardados antes de que existiera un campo no lo traen: `?? ""` / `?? []` donde importe.

## 4. Lógica de cada módulo (servidor o navegador)

| Módulo | Funciones |
|---|---|
| Contacto | `contactTypes`, `contactMessage`, `contactChannels`, `placeName` |
| Adoptables | `adoptableItems(sections.adoptables, vgenDelPerfil)`: cada uno con `label`, `slug` (para su enlace propio) y `adoptUrl` (`null` si ya no está disponible); `null` si está apagado |
| Reseñas | `allReviews(sections.resenas, reviews)`: lista con texto y promedio, `null` si está apagado |
| Schedule | `activeQueue`, `stepOf`, `STEPS`, `dayInfo`, `monthWeeks`, `dayKey` |
| Visor | `view(lista, i)`: atributos para cualquier botón que abre el visor; `type Piece = [src, pie]` |
| Calendario | `calendarKey`, `tabbableDay`, `monthOf`, `inMonth` (lo usa `useCalendarKeys`) |
| Opciones de módulo | `option(panel, módulo, clave, respaldo)`: lo elegido en el panel, del tipo del respaldo |

Los tipos de cada sección (`Perfil`, `Servicios`, `PanelSite`…) se importan de `"panel-kit"`. Se generan en el panel
con `npm run kit:types`: no los edites aquí.

## 5. Comportamiento del navegador (`"panel-kit/client"`)

```tsx
"use client";
import { useViewer, useCalendarKeys, PanelPreview } from "panel-kit/client";
```

- **`useViewer()`**: visor de imágenes. Abre con cualquier elemento que tenga `view(...)` (también los de server
  components), flechas del teclado, swipe en táctil, clic fuera para cerrar, precarga de las de al lado y devuelve el
  foco al cerrar. Tú pones el `<dialog>`:

  ```tsx
  const v = useViewer();
  <dialog className="mi-visor" {...v.dialogProps}>
    <h2>{v.caption}</h2> <button onClick={v.close}>Cerrar</button>
    <div {...v.swipeProps}>{v.src && <img key={v.src} src={v.src} alt={v.caption} />}</div>
    {v.many && <><button onClick={v.prev}>←</button><button onClick={v.next}>→</button></>}
  </dialog>
  ```

- **`useCalendarKeys(ref, { picked, setPicked, month, setMonth })`**: calendario con teclado (flechas, Inicio/Fin,
  cambia de mes solo). Cada botón de día lleva `data-day="AAAA-MM-DD"` y `tabIndex={keys.tabIndex(día)}`; la tabla,
  `ref` y `onKeyDown={keys.onKeyDown}`.
- **`<PanelPreview />`**: colores en vivo dentro del panel. En el layout raíz:
  `{process.env.NEXT_PUBLIC_PANEL_URL && <PanelPreview />}`. Aplica cada color como `--c-<clave>` en formato `R G B`;
  tu CSS usa esas variables (`rgb(var(--c-primary))`).

## 6. Protección del arte (robots de IA y copias)

Tres líneas y queda en toda la web, sin tocar cada imagen:

```ts
// next.config.ts: avisa "no usar para IA" y responde 403 a los robots que entrenan y a los copiadores de webs
import { shield } from "panel-kit/shield";
export default shield(nextConfig); // conserva tus headers y rewrites

// src/app/api/no-ai/route.ts: a donde los manda (obligatoria con shield)
export { GET } from "panel-kit/no-ai";

// src/app/robots.ts
export { robots as default } from "panel-kit/robots";
```

Y en el layout raíz, `<ArtGuard />` (de `"panel-kit/client"`), **obligatorio desde la 1.3**: sin "guardar imagen" con
clic derecho, toque largo ni arrastre, y abre los **dibujos sellados**.

Un dibujo sellado (`….art.jpg`, `….art.webp`) es un solo archivo con dos versiones: lo que se ve en la web, con la firma
suave, y la copia con la firma fuerte, que es lo que se llevan al guardarlo, enlazarlo o bajar la página. Con
`<ArtGuard />` puesto no hay que tocar cada `<img>` (sirve también con `next/image`). Sin JavaScript, o si algo falla, se
ve la copia. El panel sella solo cuando la web dice tener panel-kit 1.3 o más; el bucket necesita la regla CORS de GET
(README de panel-sitios).

- Google, las tarjetas de las redes y los buscadores con IA que traen visitas entran normal.
- `/api/` queda fuera del bloqueo: ahí llama el panel.
- El panel firma, achica y sella las imágenes al subirlas; las que ya están en la carpeta de la web, con
  `scripts/sign-art.mjs` de panel-sitios.
- Las imágenes que arma el servidor (tarjetas para compartir) salen de la copia con la firma fuerte.
- Los animados van sellados, pero lo que se ve no lleva la firma suave.
- Nada de esto frena una captura de pantalla, a quien lea el código y ordene el dibujo, ni a un robot que se hace pasar por un navegador. Para esos últimos,
  además: Vercel → Firewall → "AI Bots" → Deny en AI Crawlers.

## 7. Actualizar

Cada web fija una versión exacta (`#v1.0.0`). Para pasar a otra:

```bash
npm install github:Diiego0/panel-kit#v1.3.0
```

Actualiza una web, revisa su vista previa en Vercel y luego las demás. Un número mayor (`v2.0.0`) avisa de que algo
cambió y la web tiene que ajustarse; los otros no rompen nada.

Para sacar una versión: cambia `version` en `package.json` y `KIT_VERSION` en `src/manifest.ts` (un test exige que
coincidan), `npm test`, commit y `git tag vX.Y.Z && git push --tags`.

## Lo que no trae

- **Diseño**: cada web dibuja todo a su manera.
- **Entregas (`/d/<enlace>`)**: dependen del diseño; ver `src/lib/panel-deliveries.ts` en cali-kki-web.
- **Secciones a medida** de un cliente: llegan en `sections` sin tipo; las tipa su web.
