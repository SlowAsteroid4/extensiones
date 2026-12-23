// Arma los productos a partir de la lista de tonos del catálogo impreso.
// Función pura (testeable sin DB); quien escribe es cargar-catalogo.ts.
import { z } from "zod";
import { slugificar } from "../src/shared/texto/slug";
import type { FamiliaTono } from "../src/shared/validacion/familias";
import { productoSchema } from "../src/shared/validacion/schemas";
import { CATEGORIAS_SEED, type CategoriaSeed } from "./seed-data";

/** Letra de color en la lista → familia. La primera de cada tono es la principal. */
const FAMILIA_POR_LETRA: Record<string, FamiliaTono> = {
  n: "negros",
  c: "castaños",
  r: "rubios",
  j: "rojizos",
  g: "grises",
  f: "fantasía",
  d: "degradados",
};

const CATEGORIA_CLIP = CATEGORIAS_SEED.find((c) => c.id === "cat_clip")!;
const TIPOS: Record<string, { categoria: CategoriaSeed; texto: string }> = {
  lacias: {
    categoria: { id: "cat_lacias", nombre: "Extensiones lacias", slug: "extensiones-lacias", orden: 4 },
    texto: "Extensiones lacias",
  },
  onduladas: {
    categoria: { id: "cat_onduladas", nombre: "Extensiones onduladas", slug: "extensiones-onduladas", orden: 5 },
    texto: "Extensiones onduladas",
  },
  tape: {
    categoria: { id: "cat_tape", nombre: "Extensiones tape", slug: "extensiones-tape", orden: 6 },
    texto: "Extensiones tape",
  },
  "curly crochet": {
    categoria: { id: "cat_crochet", nombre: "Curly crochet", slug: "curly-crochet", orden: 7 },
    texto: "Extensiones curly crochet",
  },
  "clip lacia": { categoria: CATEGORIA_CLIP, texto: "Extensiones de clip lacias" },
  "clip ondulada": { categoria: CATEGORIA_CLIP, texto: "Extensiones de clip onduladas" },
};

// [nombre, tipo, letras de color, clave]
const listaSchema = z
  .array(
    z.tuple([
      z.string().trim().min(1),
      z.string().transform((t) => t.trim().toLowerCase()).refine((t) => t in TIPOS, "tipo desconocido"),
      z.string().regex(/^[ncrjgfd]+$/, "letras de color inválidas"),
      z.string().regex(/^[A-Z]{2}-\d{2}$/, "clave inválida"),
    ])
  )
  .min(1);

export function construirCarga(lista: unknown) {
  const filas = listaSchema.parse(lista);
  const claves = filas.map(([, , , clave]) => clave);
  const repetidas = claves.filter((clave, i) => claves.indexOf(clave) !== i);
  if (repetidas.length) throw new Error(`Claves repetidas: ${[...new Set(repetidas)].join(", ")}`);

  const productos = filas.map(([nombre, tipo, letras, clave]) => {
    const [principal, ...extra] = [...new Set(letras)].map((letra) => FAMILIA_POR_LETRA[letra]);
    // Los textos solo dicen lo que consta en el catálogo: ni material ni origen
    // del cabello, que la dueña aún no confirma.
    const datos = productoSchema.parse({
      nombre_tono: nombre,
      slug: slugificar(`${nombre} ${tipo} ${clave}`),
      familia_tono: principal,
      tipo,
      descripcion: `${TIPOS[tipo].texto} en tono ${nombre}.`,
      fotos: [`/tonos/${clave}.jpg`],
      categoria_id: TIPOS[tipo].categoria.id,
      activo: true,
    });
    return { ...datos, id: `prod_${clave.toLowerCase().replace("-", "_")}`, clave, familias_extra: extra };
  });

  const categorias = [...new Map(filas.map(([, tipo]) => [TIPOS[tipo].categoria.id, TIPOS[tipo].categoria])).values()];
  return { categorias, productos };
}
