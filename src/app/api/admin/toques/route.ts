import { requiereAdmin } from "@/modules/admin/guardia";
import { resumirToques } from "@/modules/toques/toques";

// Cuánta gente tocó un botón de WhatsApp y por qué tonos preguntó.
export async function GET() {
  const guardia = await requiereAdmin();
  if (!guardia.ok) return guardia.respuesta;

  return Response.json(await resumirToques());
}
