// /robots.txt: los buscadores y las redes entran normal; los que entrenan IA, a ninguna parte.
//   // src/app/robots.ts
//   export { robots as default } from "panel-kit/robots";
import type { MetadataRoute } from "next";
import { AI_BOTS } from "./shield.js";

export function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: AI_BOTS, disallow: "/" }, { userAgent: "*", allow: "/" }] };
}
