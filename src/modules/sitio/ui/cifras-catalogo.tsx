"use client";
// Cuántos tonos, tipos y colores hay HOY en el catálogo. Se cuentan, no se
// escriben: si se agregan o quitan tonos, la cifra sigue siendo cierta.
import { useTonos } from "./tonos";
import estilos from "./sitio.module.css";

export function CifrasCatalogo() {
  const tonos = useTonos();
  if (!tonos) return null;
  const lista = [...tonos.values()];
  const cifras = [
    { total: lista.length, texto: "tonos en el catálogo" },
    { total: new Set(lista.map((t) => t.tipo)).size, texto: "tipos de extensión" },
    { total: new Set(lista.flatMap((t) => [t.familia_tono, ...t.familias_extra])).size, texto: "grupos de color" },
  ];
  return (
    <section className={estilos.cifras}>
      <dl>
        {cifras.map((c) => (
          <div key={c.texto}>
            <dt>{c.texto}</dt>
            <dd>{c.total}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
