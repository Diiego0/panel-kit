// Lógica del módulo "Contacto", igual para todas las webs (cada web dibuja el formulario a su manera).
// Sin React ni servidor: sirve en server y client components.
//
//   const types = contactTypes(sections.servicios, sections.contacto, vgenDelPerfil);
//   const msg = contactMessage(types[i], idea);
//   const where = contactChannels(sections.perfil, sections.contacto, msg);
//
// Un tipo con `url` (un servicio con "Enlace para pedir") se pide ahí: la web copia el mensaje y abre el enlace.
// Un tipo sin `url` (los tipos extra, o un servicio sin enlace) va por `contactChannels`: X con el mensaje ya
// escrito si tiene su ID numérico, correo con el mensaje si lo muestra, y sus otras redes (el mensaje va copiado).
import type { Contacto, Perfil, Servicios } from "./types";

export type ContactType = { name: string; price: number | null; url: string | null };
export type Channel = {
  name: string;
  href: string;
  /** true: el enlace ya lleva el mensaje (chat de X, correo). false: hay que copiarlo y pegarlo allá. */
  prefilled: boolean;
};

// redes que reciben mensajes; YouTube, Art Fight y parecidas no
const MESSAGING = /^(x|twitter)$|bluesky|bsky|vgen|instagram|discord|tumblr|threads|facebook|kofi|ko-fi/i;
const X = /^(x|twitter)$/i;
const EMAIL = /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/; // sin ? & # que romperían el mailto:
const https = (u: string) => /^https:\/\/[^\s"'<>]+$/.test(u);

// Sus servicios visibles (con su enlace para pedir, o `fallbackUrl`) y después los tipos extra (sin enlace).
export function contactTypes(servicios?: Servicios, contacto?: Contacto, fallbackUrl?: string): ContactType[] {
  const services = (servicios?.items ?? [])
    .filter((s) => !s.hidden && s.name?.trim())
    .map((s) => ({ name: s.name.trim(), price: s.price ?? null, url: https(s.orderUrl ?? "") ? s.orderUrl : fallbackUrl && https(fallbackUrl) ? fallbackUrl : null }));
  const extras = (contacto?.extraTypes ?? []).map((t) => String(t).trim()).filter(Boolean).map((name) => ({ name, price: null, url: null }));
  return [...services, ...extras];
}

// El mensaje que se copia o se manda. `price` ya formateado por la web (moneda), si quiere mostrarlo.
export function contactMessage(type: ContactType | undefined, idea: string, price?: string): string {
  const head = !type ? "Hi!" : type.url ? `Hi! I'd like to request: ${type.name}${price ? ` (from ${price})` : ""}.` : `Hi! ${type.name}:`;
  const body = idea.trim();
  return body ? `${head}\n\n${body}` : head;
}

// Por dónde escribirle: sus redes que reciben mensajes y, si lo marcó, su correo.
export function contactChannels(perfil?: Pick<Perfil, "socials" | "email">, contacto?: Pick<Contacto, "xUserId" | "showEmail">, message = ""): Channel[] {
  const out: Channel[] = [];
  const id = contacto?.xUserId?.trim() ?? "";
  for (const s of perfil?.socials ?? []) {
    if (!s?.url || !https(s.url) || !MESSAGING.test(s.name ?? "")) continue;
    if (X.test(s.name) && /^\d{1,25}$/.test(id)) {
      const text = message ? `&text=${encodeURIComponent(message)}` : "";
      out.push({ name: s.name, href: `https://x.com/messages/compose?recipient_id=${id}${text}`, prefilled: !!message });
    } else out.push({ name: s.name, href: s.url, prefilled: false });
  }
  const email = perfil?.email?.trim() ?? "";
  if (contacto?.showEmail && EMAIL.test(email)) {
    const body = message ? `?body=${encodeURIComponent(message)}` : "";
    out.push({ name: "Email", href: `mailto:${email}${body}`, prefilled: !!message });
  }
  return out;
}

// Nombre del lugar al que lleva un enlace, para el texto del botón: "VGen", "Ko-fi" o "the order page".
export function placeName(url: string | null): string {
  try {
    const host = new URL(url ?? "").hostname;
    if (/(^|\.)vgen\.co$/.test(host)) return "VGen";
    if (/(^|\.)ko-fi\.com$/.test(host)) return "Ko-fi";
    if (/(^|\.)skeb\.jp$/.test(host)) return "Skeb";
  } catch {}
  return "the order page";
}
