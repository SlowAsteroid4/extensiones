// Curaduría de la portada, por clave del catálogo. Si una clave no existe en la
// base simplemente no sale: nada de esto es requisito para que la página abra.

/** Foto única con las tiras de cabello lado a lado, en el orden de TONOS_CORTINA. */
export const FOTO_CORTINA = "/tonos/cortina.jpg";

export const TONOS_CORTINA = [
  "LA-36", "LA-07", "LA-11", "LA-30", "LA-42", "LA-40", "TA-09", "LA-09",
  "LA-23", "CL-17", "LA-22", "TA-03", "LA-37", "LA-12", "LA-05", "LA-06",
] as const;

/** Los primeros de la cuadrícula: variedad de color y de tipo a primera vista. */
const PRIMEROS = [
  "CU-05", "LA-07", "CL-03", "ON-27", "CU-03", "LA-30",
  "CL-07", "TA-10", "ON-07", "LA-42", "CU-15", "ON-04",
];

/** Primero los elegidos; el resto conserva el orden en que llegó. */
export function ordenarParaPortada<T extends { clave: string | null }>(productos: T[]): T[] {
  const rango = (p: T) => {
    const lugar = p.clave ? PRIMEROS.indexOf(p.clave) : -1;
    return lugar === -1 ? PRIMEROS.length : lugar;
  };
  return [...productos].sort((a, b) => rango(a) - rango(b));
}

/** Orden en que se ofrecen los tipos; los que no están aquí van al final. */
const TIPOS = ["lacias", "onduladas", "curly crochet", "tape", "clip lacia", "clip ondulada"];

export function ordenarTipos(tipos: string[]): string[] {
  const rango = (t: string) => {
    const lugar = TIPOS.indexOf(t.toLowerCase());
    return lugar === -1 ? TIPOS.length : lugar;
  };
  return [...tipos].sort((a, b) => rango(a) - rango(b) || a.localeCompare(b, "es"));
}
