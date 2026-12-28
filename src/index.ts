// Entrada de servidor y compartida: datos del panel, tipos y la lógica pura de cada módulo.
// Los hooks del navegador están en "panel-kit/client"; las rutas, en "panel-kit/revalidate", "/manifest" y "/live".
export * from "./types";
export { panelData, panelConfigured } from "./data";
export * from "./contact";
export * from "./adoptables";
export * from "./reviews";
export * from "./schedule";
export * from "./viewer";
export * from "./calendar";
export { option } from "./options";
export type { Manifest, ModuleOption, ModuleOptions } from "./manifest";
