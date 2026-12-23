// Cuerpo de POST /api/toques. `origen` dice qué botón fue:
//   tono  → "Pedir precio" de un tono
//   lista → un mensaje con varios tonos elegidos
//   ayuda → los botones generales ("¿Dudas de tono?")
import { z } from "zod";

export const ORIGENES_TOQUE = ["tono", "lista", "ayuda"] as const;
export type OrigenToque = (typeof ORIGENES_TOQUE)[number];

export const MAX_TONOS_POR_MENSAJE = 30;

export const toqueSchema = z.object({
  origen: z.enum(ORIGENES_TOQUE),
  productos: z.array(z.string().min(1).max(60)).max(MAX_TONOS_POR_MENSAJE).default([]),
});
