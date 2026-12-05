// Leer una opción de módulo que se eligió en el panel (las declara la web en su manifiesto, ver manifest.ts).
//
//   const likes = option(panel, "resenas", "likes", false);   // boolean
//
// Devuelve el respaldo si el panel no responde, si el módulo está apagado, si nunca se guardó o si el valor guardado
// no es del mismo tipo que el respaldo (p. ej. tras cambiar la opción de tipo en la web).
type WithOptions = { options?: Record<string, Record<string, unknown>> } | null | undefined;

// sobrecargas: el resultado es boolean / number / string, no el literal del respaldo (false → boolean)
export function option(panel: WithOptions, module: string, key: string, fallback: boolean): boolean;
export function option(panel: WithOptions, module: string, key: string, fallback: number): number;
export function option(panel: WithOptions, module: string, key: string, fallback: string): string;
export function option(panel: WithOptions, module: string, key: string, fallback: string | number | boolean) {
  const v = panel?.options?.[module]?.[key];
  return typeof v === typeof fallback ? v : fallback;
}
