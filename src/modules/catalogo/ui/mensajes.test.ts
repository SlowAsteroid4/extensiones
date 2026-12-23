import { describe, expect, it } from "vitest";
import { ligaWhatsApp, mensajeDeBusqueda, mensajeDeLista, mensajeDeTono } from "./mensajes";

const miel = { nombre_tono: "Miel", tipo: "Lacias", clave: "LA-99" };
const cielo = { nombre_tono: "Cielo", tipo: "tape", clave: null };

describe("mensajes de WhatsApp", () => {
  it("un tono: dice que viene del catálogo en línea, con tono, tipo y clave", () => {
    expect(mensajeDeTono(miel)).toBe(
      "Hola, vi tu catálogo en línea y me gustaría más información del tono Miel (lacias, clave LA-99). ¿Me pasas precio y largos?"
    );
  });

  it("sin clave (capturado en el panel) no deja el hueco", () => {
    expect(mensajeDeTono(cielo)).toContain("Cielo (tape).");
  });

  it("varios tonos van en un solo mensaje; uno solo usa el mensaje de un tono", () => {
    expect(mensajeDeLista([miel, cielo])).toContain("• Miel (lacias, clave LA-99)\n• Cielo (tape)\n");
    expect(mensajeDeLista([miel])).toBe(mensajeDeTono(miel));
  });

  it("búsqueda sin resultado: lleva lo que buscaba", () => {
    expect(mensajeDeBusqueda(" miel ", "Rubios")).toBe(
      'Hola, vi tu catálogo en línea y busco un tono como "miel" en rubios. ¿Cuál me recomiendas?'
    );
  });

  it("la liga va al WhatsApp de la empresa con el texto codificado", () => {
    const url = new URL(ligaWhatsApp(mensajeDeLista([miel, cielo])));
    expect(url.origin + url.pathname).toBe("https://wa.me/523346116390");
    expect(url.searchParams.get("text")).toBe(mensajeDeLista([miel, cielo]));
  });
});
