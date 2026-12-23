// Modo catálogo: con la compra apagada el servidor no vende, aunque alguien
// llame al API directo.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/shared/auth/config", () => ({ auth: vi.fn(async () => null) }));

import { compraEnLinea } from "@/shared/config/tienda";
import { prisma } from "@/shared/db/client";
import { POST as postPedido } from "../pedidos/route";

afterEach(() => vi.unstubAllEnvs());

describe("compra en línea apagada", () => {
  it("solo 'si' la enciende: ausente o mal escrita queda apagada", () => {
    for (const valor of ["", "true", "SI", "no"]) {
      vi.stubEnv("NEXT_PUBLIC_COMPRA_EN_LINEA", valor);
      expect(compraEnLinea()).toBe(false);
    }
    vi.stubEnv("NEXT_PUBLIC_COMPRA_EN_LINEA", "si");
    expect(compraEnLinea()).toBe(true);
  });

  it("POST /api/pedidos → 503 y no crea pedido", async () => {
    vi.stubEnv("NEXT_PUBLIC_COMPRA_EN_LINEA", "");
    const antes = await prisma.pedido.count();
    const variante = await prisma.varianteLargo.findFirstOrThrow({ where: { existencias: { gt: 0 } } });
    const res = await postPedido(
      new Request("http://localhost:3000/api/pedidos", {
        method: "POST",
        body: JSON.stringify({
          items: [{ variante_id: variante.id, cantidad: 1 }],
          email_contacto: "test-modo-catalogo@example.com",
        }),
      })
    );
    expect(res.status).toBe(503);
    expect(await prisma.pedido.count()).toBe(antes);
  });
});
