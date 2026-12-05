// src/contact.ts: la lógica del módulo Contacto que usan todas las webs.
import test from "node:test";
import assert from "node:assert/strict";
import { contactChannels, contactMessage, contactTypes, placeName } from "../src/contact.ts";

const perfil: any = {
  email: "noni@example.com",
  socials: [
    { name: "X", url: "https://x.com/noni" },
    { name: "YouTube", url: "https://www.youtube.com/@noni" },
    { name: "VGen", url: "https://vgen.co/noni" },
    { name: "Bluesky", url: "javascript:alert(1)" },
  ],
};
const servicios: any = {
  items: [
    { name: "Painting", price: 50, hidden: false, orderUrl: "https://vgen.co/noni/service/painting/1" },
    { name: "Postcard", price: 25, hidden: false, orderUrl: "" },
    { name: "Secret", price: 9, hidden: true, orderUrl: "" },
  ],
};

test("tipos: servicios visibles con su enlace (o el de respaldo), y después los extra sin enlace", () => {
  const types = contactTypes(servicios, { extraTypes: ["Just a question", " "] } as any, "https://vgen.co/noni");
  assert.deepEqual(types, [
    { name: "Painting", price: 50, url: "https://vgen.co/noni/service/painting/1" },
    { name: "Postcard", price: 25, url: "https://vgen.co/noni" },
    { name: "Just a question", price: null, url: null },
  ]);
  assert.deepEqual(contactTypes(undefined, undefined), []);
});

test("canales: solo redes que reciben mensajes y con https; X ya escrito con su ID; correo solo si lo muestra", () => {
  assert.deepEqual(contactChannels(perfil, { xUserId: "", showEmail: false } as any, "hola"), [
    { name: "X", href: "https://x.com/noni", prefilled: false },
    { name: "VGen", href: "https://vgen.co/noni", prefilled: false },
  ]);
  const withAll = contactChannels(perfil, { xUserId: "123", showEmail: true } as any, "hi & bye");
  assert.equal(withAll[0].href, "https://x.com/messages/compose?recipient_id=123&text=hi%20%26%20bye");
  assert.equal(withAll[0].prefilled, true);
  assert.deepEqual(withAll.at(-1), { name: "Email", href: "mailto:noni@example.com?body=hi%20%26%20bye", prefilled: true });
  // un ID raro no se pega en el enlace; un correo con ? no arma un mailto roto
  assert.equal(contactChannels(perfil, { xUserId: "12&x=1" } as any)[0].href, "https://x.com/noni");
  assert.equal(contactChannels({ ...perfil, email: "a?b@x.com" }, { showEmail: true } as any).some((c) => c.name === "Email"), false);
});

test("mensaje y nombre del lugar", () => {
  assert.equal(contactMessage({ name: "Painting", price: 50, url: "https://vgen.co/x" }, " my OC ", "$50"), "Hi! I'd like to request: Painting (from $50).\n\nmy OC");
  assert.equal(contactMessage({ name: "Just a question", price: null, url: null }, ""), "Hi! Just a question:");
  assert.equal(placeName("https://vgen.co/noni/service/a/1"), "VGen");
  assert.equal(placeName("https://example.com/order"), "the order page");
  assert.equal(placeName(null), "the order page");
});
