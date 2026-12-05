// Lista de módulos que esta web sabe dibujar, y las opciones extra que tiene cada uno. El panel la lee en
// GET /api/panel-manifest: en Funciones solo ofrece esos módulos y, en la página de cada módulo, dibuja solas sus
// opciones (sin programar el panel). Pública a propósito: no lleva nada privado.
//
//   // src/app/api/panel-manifest/route.ts
//   import { manifest } from "panel-kit/manifest";
//   export const GET = manifest(["perfil", "galeria", "resenas"], {
//     resenas: { likes: { label: "Permitir likes", kind: "checkbox", default: false } },
//   });
//
// La web lee lo que se eligió con option(panel, "resenas", "likes", false) (ver options.ts).

// Igual que "version" en package.json (un test lo comprueba): se escribe aquí para no importar JSON en la web.
export const KIT_VERSION = "1.1.0";

// Los tipos que el panel sabe dibujar como opción (los mismos de sus formularios, sin imágenes ni listas)
export type ModuleOption =
  | { kind: "checkbox"; label: string; description?: string; default?: boolean }
  | { kind: "text"; label: string; description?: string; default?: string; multiline?: boolean }
  | { kind: "integer"; label: string; description?: string; default?: number; min?: number; max?: number }
  | { kind: "select"; label: string; description?: string; default: string; options: { value: string; label: string }[] }
  | { kind: "color"; label: string; description?: string; default?: string };

// módulo → clave de la opción → cómo se edita
export type ModuleOptions = Record<string, Record<string, ModuleOption>>;

export type Manifest = { modules: string[]; kit: string; options?: ModuleOptions };

export function manifestBody(modules: readonly string[], options?: ModuleOptions | null): Manifest {
  const list = [...new Set(modules.filter((m) => typeof m === "string" && m.trim()).map((m) => m.trim()))].sort();
  // solo opciones de módulos que la web declara dibujar, y que tengan al menos una
  const opts = Object.fromEntries(Object.entries(options ?? {}).filter(([m, o]) => list.includes(m) && o && Object.keys(o).length));
  return { modules: list, kit: KIT_VERSION, ...(Object.keys(opts).length ? { options: opts } : {}) };
}

export const manifest = (modules: readonly string[], options?: ModuleOptions) => {
  const body = manifestBody(modules, options);
  return function GET() {
    return Response.json(body, { headers: { "cache-control": "public, max-age=300" } });
  };
};
