// familia_tono es un "enum editable" (spec §2): la lista vive aquí, no en Postgres,
// para poder editarla sin migración. Las 5 primeras son las del piloto; las
// últimas 3 llegaron con el catálogo real (grises, colores de fantasía y
// degradados no cabían en ninguna).
export const FAMILIAS_TONO = [
  "rubios",
  "castaños",
  "negros",
  "rojizos",
  "mechas",
  "grises",
  "fantasía",
  "degradados",
] as const;

export type FamiliaTono = (typeof FAMILIAS_TONO)[number];

const ETIQUETAS: Partial<Record<string, string>> = { grises: "Grises y blancos" };

/** "rubios" → "Rubios"; "grises" → "Grises y blancos". */
export function etiquetaFamilia(familia: string): string {
  return ETIQUETAS[familia] ?? familia.charAt(0).toUpperCase() + familia.slice(1);
}

// Largos disponibles para variantes, en PULGADAS (resolución de la mesa en T4).
export const LARGOS_DISPONIBLES = [18, 20, 22, 24] as const;
export type LargoDisponible = (typeof LARGOS_DISPONIBLES)[number];
