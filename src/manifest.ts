// Lista de módulos que esta web sabe dibujar. El panel la lee en GET /api/panel-manifest y en la pestaña Funciones
// solo ofrece esos (los que aparecen aquí salen solos al publicar la web). Pública a propósito: no lleva nada privado.
//
//   // src/app/api/panel-manifest/route.ts
//   import { manifest } from "panel-kit/manifest";
//   export const GET = manifest(["perfil", "galeria", "servicios", "nonis"]);

// Igual que "version" en package.json (un test lo comprueba): se escribe aquí para no importar JSON en la web.
export const KIT_VERSION = "1.0.0";

export type Manifest = { modules: string[]; kit: string };

export const manifestBody = (modules: readonly string[]): Manifest => ({
  modules: [...new Set(modules.filter((m) => typeof m === "string" && m.trim()).map((m) => m.trim()))].sort(),
  kit: KIT_VERSION,
});

export const manifest = (modules: readonly string[]) => {
  const body = manifestBody(modules);
  return function GET() {
    return Response.json(body, { headers: { "cache-control": "public, max-age=300" } });
  };
};
