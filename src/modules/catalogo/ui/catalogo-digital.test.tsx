// @vitest-environment jsdom
// Catálogo digital: filtros, "Mis tonos", el mensaje de WhatsApp y el conteo.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProveedorCarrito } from "@/modules/compra/ui/carrito-contexto";
import { CatalogoDigital } from "./catalogo-digital";
import type { ProductoAPI } from "./tipos";

function tono(id: string, nombre: string, tipo: string, familia: string, extra: string[] = []): ProductoAPI {
  return {
    id,
    nombre_tono: nombre,
    slug: id,
    clave: id.toUpperCase(),
    familia_tono: familia,
    familias_extra: extra,
    tipo,
    fotos: [`/tonos/${id}.jpg`],
    categoria: { id: "cat", nombre: "Cat", slug: "cat" },
    variantes: [],
  };
}

const TONOS = [
  tono("la-91", "Miel", "lacias", "rubios"),
  tono("ta-92", "Miel", "tape", "rubios", ["degradados"]),
  tono("cu-93", "Fucsia Eléctrico", "curly crochet", "fantasía"),
];

const beacon = vi.fn(() => true);

function montar(productos = TONOS, forma?: string) {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ total: productos.length, productos })));
  render(
    <ProveedorCarrito>
      <CatalogoDigital formaInicial={forma} />
    </ProveedorCarrito>
  );
}

async function ultimoToque() {
  const blob = (beacon.mock.calls as unknown as [string, Blob][]).at(-1)![1];
  const lector = new FileReader();
  return new Promise((listo) => {
    lector.onload = () => listo(JSON.parse(String(lector.result)));
    lector.readAsText(blob);
  });
}

const textoDe = (liga: HTMLElement) => new URL(liga.getAttribute("href")!).searchParams.get("text");

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_COMPRA_EN_LINEA", "");
  window.localStorage.clear();
  beacon.mockClear();
  Object.defineProperty(navigator, "sendBeacon", { value: beacon, configurable: true });
  // jsdom no implementa <dialog>.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("CatalogoDigital", () => {
  it("muestra todos los tonos sin precio y sin carrito", async () => {
    montar();
    expect(await screen.findByText("3 tonos")).toBeDefined();
    expect(screen.queryByText(/\$/)).toBeNull();
    expect(screen.queryByText(/Carrito/)).toBeNull();
    expect(screen.getAllByText("Pedir precio")).toHaveLength(3);
  });

  it("buscar ignora acentos y combina con tipo y color, incluidos los colores extra", async () => {
    montar();
    await screen.findByText("3 tonos");
    fireEvent.change(screen.getByLabelText("Busca un tono"), { target: { value: "electrico" } });
    expect(screen.getByText("1 tono")).toBeDefined();

    fireEvent.change(screen.getByLabelText("Busca un tono"), { target: { value: "miel" } });
    expect(screen.getByText("2 tonos")).toBeDefined();
    fireEvent.click(within(screen.getByRole("group", { name: "Color" })).getByText("Degradados"));
    expect(screen.getByText("1 tono")).toBeDefined();

    fireEvent.click(screen.getByText("Quitar filtros"));
    expect(screen.getByText("3 tonos")).toBeDefined();
  });

  it("desde la portada abre en una forma, que junta varios tipos", async () => {
    montar(TONOS, "lacias");
    expect(await screen.findByText("2 tonos")).toBeDefined();
    const tipos = within(screen.getByRole("group", { name: "Tipo de extensión" }));
    fireEvent.click(tipos.getByText(/Curly crochet/));
    expect(screen.getByText("1 tono")).toBeDefined();
    expect(tipos.queryByRole("button", { name: "Lacias" })).toBeNull();
    fireEvent.click(screen.getByText("Quitar filtros"));
    expect(screen.getByText("3 tonos")).toBeDefined();
  });

  it("una forma que no existe se ignora", async () => {
    montar(TONOS, "moradas");
    expect(await screen.findByText("3 tonos")).toBeDefined();
    expect(screen.queryByText("Quitar filtros")).toBeNull();
  });

  it("sin resultados ofrece preguntar con lo que buscó", async () => {
    montar();
    await screen.findByText("3 tonos");
    fireEvent.change(screen.getByLabelText("Busca un tono"), { target: { value: "verde" } });
    expect(textoDe(screen.getByText("Preguntar por WhatsApp"))).toContain('como "verde"');
  });

  it("pedir precio abre el chat de la empresa con el tono y cuenta el toque", async () => {
    montar();
    const liga = await screen.findByLabelText("Pedir precio: Miel, tape, por WhatsApp");
    expect(liga.getAttribute("href")).toContain("https://wa.me/523346116390?text=");
    expect(textoDe(liga)).toContain("vi tu catálogo en línea");
    expect(textoDe(liga)).toContain("Miel (tape, clave TA-92)");
    fireEvent.click(liga);
    expect(await ultimoToque()).toEqual({ origen: "tono", productos: ["ta-92"] });
  });

  it("Mis tonos junta varios en un mensaje y sobrevive a recargar", async () => {
    montar();
    fireEvent.click(await screen.findByLabelText("Guardar Miel, lacias"));
    fireEvent.click(screen.getByLabelText("Guardar Fucsia Eléctrico, curly crochet"));
    expect(screen.getByText("2 tonos elegidos")).toBeDefined();
    const liga = screen.getByText("Preguntar precio");
    expect(textoDe(liga)).toContain("• Miel (lacias, clave LA-91)\n• Fucsia Eléctrico (curly crochet, clave CU-93)");
    fireEvent.click(liga);
    expect(await ultimoToque()).toEqual({ origen: "lista", productos: ["la-91", "cu-93"] });

    cleanup();
    montar();
    expect(await screen.findByText("2 tonos elegidos")).toBeDefined();
  });

  it("la ficha ofrece el mismo tono en otros tipos y se cierra", async () => {
    montar();
    fireEvent.click(await screen.findByLabelText("Ver Miel, lacias"));
    const ficha = screen.getByRole("dialog", { name: "Miel, lacias" });
    fireEvent.click(within(ficha).getByText("Tape"));
    const otra = screen.getByRole("dialog", { name: "Miel, tape" });
    fireEvent.click(within(otra).getByLabelText("Cerrar"));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("si la API falla, hay reintento; si está vacío, lo dice", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 500 })));
    render(
      <ProveedorCarrito>
        <CatalogoDigital />
      </ProveedorCarrito>
    );
    expect(await screen.findByText("No pudimos cargar el catálogo")).toBeDefined();
    cleanup();
    montar([]);
    expect(await screen.findByText("Estamos preparando el catálogo")).toBeDefined();
  });

  it("con la compra encendida, un tono con precio lleva a su ficha", async () => {
    vi.stubEnv("NEXT_PUBLIC_COMPRA_EN_LINEA", "si");
    montar([
      { ...TONOS[0], variantes: [{ id: "v", largo_pulgadas: 20, precio_mxn: 100000, existencias: 1, sku: "S" }] },
      TONOS[1],
    ]);
    expect((await screen.findByText("Ver precio y largos")).getAttribute("href")).toBe("/producto/la-91");
    expect(screen.getAllByText("Pedir precio")).toHaveLength(1);
    expect(screen.getByText("Carrito (0)")).toBeDefined();
  });
});
