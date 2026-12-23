// Las tres formas del cabello con las que entra la portada. Cada una junta
// varios tipos del catálogo; /catalogo?forma=<slug> abre ya filtrado.

export interface Forma {
  slug: string;
  nombre: string;
  /** tipos del catálogo, en minúsculas como vienen de la base */
  tipos: readonly string[];
  /** acercamientos que se van turnando en la portada */
  fotos: readonly string[];
}

export const FORMAS: readonly Forma[] = [
  {
    slug: "rizadas",
    nombre: "Rizadas",
    tipos: ["curly crochet"],
    fotos: ["/sitio/cu-03.webp", "/sitio/cu-04.webp", "/sitio/cu-05.webp"],
  },
  {
    slug: "onduladas",
    nombre: "Onduladas",
    tipos: ["onduladas", "clip ondulada"],
    fotos: ["/sitio/cl-03.webp", "/sitio/cl-07.webp", "/sitio/cl-04.webp"],
  },
  {
    slug: "lacias",
    nombre: "Lacias",
    tipos: ["lacias", "tape", "clip lacia"],
    fotos: ["/sitio/ta-10.webp", "/sitio/ta-05.webp", "/sitio/ta-09.webp"],
  },
];

export function formaPorSlug(slug: string | undefined): Forma | undefined {
  return FORMAS.find((f) => f.slug === slug);
}
