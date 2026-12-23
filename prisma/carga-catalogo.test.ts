// Datos inventados: la lista real es de la clienta y no vive en los tests.
import { describe, expect, it } from "vitest";
import { construirCarga } from "./carga-catalogo";

const LISTA = [
  ["Tono Uno", "Tape", "cd", "TA-01"],
  ["Tono Uno", "Clip lacia", "c", "CL-02"],
  ["Tono Dos", "Curly crochet", "f", "CU-03"],
];

describe("carga del catálogo", () => {
  it("arma productos sin precio, con clave, foto y colores", () => {
    const { productos, categorias } = construirCarga(LISTA);
    expect(productos).toHaveLength(3);
    expect(productos[0]).toMatchObject({
      id: "prod_ta_01",
      clave: "TA-01",
      slug: "tono-uno-tape-ta-01",
      tipo: "tape",
      familia_tono: "castaños",
      familias_extra: ["degradados"],
      fotos: ["/tonos/TA-01.jpg"],
      descripcion: "Extensiones tape en tono Tono Uno.",
    });
    expect(productos[1].categoria_id).toBe("cat_clip");
    expect(categorias.map((c) => c.id).sort()).toEqual(["cat_clip", "cat_crochet", "cat_tape"]);
  });

  it("el mismo tono en dos tipos no choca de slug", () => {
    const { productos } = construirCarga(LISTA);
    expect(new Set(productos.map((p) => p.slug)).size).toBe(3);
  });

  it("clave repetida, tipo desconocido o lista vacía → error, no carga a medias", () => {
    expect(() => construirCarga([...LISTA, ["Otro", "Tape", "n", "TA-01"]])).toThrow("TA-01");
    expect(() => construirCarga([["Otro", "Peluca", "n", "PE-01"]])).toThrow();
    expect(() => construirCarga([])).toThrow();
  });
});
