// @vitest-environment jsdom
// Inicio (formas, comparador) y Contacto (el mensaje que se manda).
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ProductoAPI } from "@/modules/catalogo/ui/tipos";
import { ContactoCliente } from "./contacto-cliente";
import { InicioCliente } from "./inicio-cliente";

// El encabezado depende del router de Next; aquí se prueba el contenido.
vi.mock("./chrome", () => ({ EncabezadoSitio: () => null, PieSitio: () => null, BandaAyudaWhatsApp: () => null }));

function tono(clave: string, tipo: string): ProductoAPI {
  return {
    id: clave,
    nombre_tono: clave,
    slug: clave,
    clave,
    familia_tono: "rojizos",
    familias_extra: [],
    tipo,
    fotos: [`/nueva/${clave}.jpg`],
    categoria: { id: "c", nombre: "C", slug: "c" },
    variantes: [],
  };
}

const beacon = vi.fn(() => true);
const abrir = vi.fn(() => ({ opener: null }));

function api(productos: ProductoAPI[] | null) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (url === "/api/testimonios") return Response.json([]);
      return productos ? Response.json({ total: productos.length, productos }) : new Response(null, { status: 500 });
    })
  );
}

const mensajeAbierto = () => new URL((abrir.mock.calls as unknown as [string][]).at(-1)![0]).searchParams.get("text");

beforeEach(() => {
  beacon.mockClear();
  abrir.mockClear();
  vi.stubGlobal("open", abrir);
  Object.defineProperty(navigator, "sendBeacon", { value: beacon, configurable: true });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Inicio", () => {
  it("cada forma lleva al catálogo filtrado y cuenta los tonos de todos sus tipos", async () => {
    api([tono("LA-07", "lacias"), tono("TA-02", "tape"), tono("ON-03", "onduladas")]);
    render(<InicioCliente />);
    const lacias = await screen.findByRole("link", { name: /Lacias, tape y clip lacia: 2 tonos/ });
    expect(lacias.getAttribute("href")).toBe("/catalogo?forma=lacias");
    expect(screen.getByRole("link", { name: /Onduladas y clip ondulada: 1 tono$/ })).toBeDefined();
  });

  it("compara el tono elegido y no enseña los que ya no están en el catálogo", async () => {
    api([tono("LA-07", "lacias"), tono("ON-03", "onduladas"), tono("LA-22", "lacias"), tono("TA-02", "tape")]);
    render(<InicioCliente />);
    const grupo = screen.getByRole("group", { name: "Tono" });
    expect(within(grupo).getAllByRole("button")).toHaveLength(5);
    await waitFor(() => expect(within(grupo).getAllByRole("button")).toHaveLength(2));
    expect(screen.queryByAltText("Cobrizo Claro, curly crochet")).toBeNull();
    fireEvent.click(within(grupo).getByText("Steel"));
    expect(screen.getByAltText("Steel, tape").getAttribute("src")).toBe("/nueva/TA-02.jpg");
  });

  it("si la API falla se queda completo, sin cifras", async () => {
    api(null);
    render(<InicioCliente />);
    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/productos", expect.anything()));
    expect(screen.getByAltText("Cobrizo Claro, lacias").getAttribute("src")).toBe("/tonos/LA-07.jpg");
    expect(screen.queryByText(/\d+ tonos/)).toBeNull();
  });

  it("el movimiento se puede detener", () => {
    api(null);
    render(<InicioCliente />);
    fireEvent.click(screen.getByText("Detener el movimiento"));
    expect(screen.queryByText("Detener el movimiento")).toBeNull();
  });
});

describe("Contacto", () => {
  it("manda el mensaje del motivo con lo que se escribió y lo cuenta", () => {
    render(<ContactoCliente />);
    fireEvent.click(screen.getByText("Precio y largos"));
    const caja = screen.getByLabelText("Tu mensaje") as HTMLTextAreaElement;
    fireEvent.change(caja, { target: { value: `${caja.value}Miel` } });
    fireEvent.click(screen.getByText("Abrir en WhatsApp"));
    expect(mensajeAbierto()).toMatch(/vi tu catálogo en línea.*Me interesa el tono: Miel$/);
    expect(beacon).toHaveBeenCalledTimes(1);
  });

  it("la duda de un pedido no cuenta como clienta nueva", () => {
    render(<ContactoCliente />);
    fireEvent.click(screen.getByText("Un pedido que ya hice"));
    fireEvent.click(screen.getByText("Abrir en WhatsApp"));
    expect(mensajeAbierto()).toContain("mi pedido");
    expect(beacon).not.toHaveBeenCalled();
  });
});
