// POST /api/toques — alguien tocó un botón de WhatsApp. Público y sin sesión.
// No guarda nada de quien toca: la IP solo pasa por el rate limit en memoria,
// que evita que una sola conexión infle el número.
import { guardarToque } from "@/modules/toques/toques";
import { ipDeSolicitud, limitadorToques } from "@/shared/seguridad/rate-limit";
import { leerJsonLimitado, respuestaSegura } from "@/shared/seguridad/respuestas";
import { toqueSchema } from "@/shared/validacion/toques";

export async function POST(request: Request) {
  const ip = ipDeSolicitud(request);
  if (limitadorToques.bloqueado(ip)) {
    return respuestaSegura({ error: "Demasiados toques seguidos." }, 429);
  }
  limitadorToques.registrarIntento(ip);

  const cuerpo = await leerJsonLimitado(request);
  if (!cuerpo.ok) return respuestaSegura({ error: cuerpo.error }, cuerpo.status);

  const parseado = toqueSchema.safeParse(cuerpo.datos);
  if (!parseado.success) return respuestaSegura({ error: "Datos inválidos" }, 400);

  await guardarToque(parseado.data);
  return new Response(null, { status: 204 });
}
