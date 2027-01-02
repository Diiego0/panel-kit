// A dónde manda shield() a los robots bloqueados. En la web, src/app/api/no-ai/route.ts:
//   export { GET } from "panel-kit/no-ai";
// Sin caché: esta respuesta sale en la dirección de una página normal y no puede quedarle guardada a una visita.
export function GET() {
  return new Response("This artwork may not be collected, copied or used to train AI.\n", {
    status: 403,
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
  });
}
