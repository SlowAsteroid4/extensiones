// Contador de WhatsApp a nivel Route Handler (DB de test, auth() mockeado).
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/shared/auth/config", () => ({ auth: vi.fn() }));

import { PRODUCTOS_SEED } from "../../../../prisma/seed-data";
import { auth } from "@/shared/auth/config";
import { prisma } from "@/shared/db/client";
import { resumirToques } from "@/modules/toques/toques";
import { POST as postToque } from "../toques/route";
import { GET as getToques } from "../admin/toques/route";

const authMock = vi.mocked(auth as unknown as () => Promise<unknown>);
const [A, B] = PRODUCTOS_SEED;
let ip = 0;

function toque(cuerpo: unknown, desde = `10.9.0.${++ip}`) {
  return postToque(
    new Request("http://localhost:3000/api/toques", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": desde },
      body: typeof cuerpo === "string" ? cuerpo : JSON.stringify(cuerpo),
    })
  );
}

const limpiar = () => prisma.toqueWhatsApp.deleteMany();
beforeEach(limpiar);
afterAll(limpiar);

describe("POST /api/toques", () => {
  it("guarda botón y tonos, y nada de quien toca", async () => {
    const res = await toque({ origen: "tono", productos: [A.id] });
    expect(res.status).toBe(204);
    const [fila] = await prisma.toqueWhatsApp.findMany();
    expect(Object.keys(fila).sort()).toEqual(["creado_en", "id", "origen", "productos"]);
    expect(fila).toMatchObject({ origen: "tono", productos: [A.id] });
  });

  it("descarta ids que no existen", async () => {
    await toque({ origen: "lista", productos: [A.id, "no-existe"] });
    expect((await prisma.toqueWhatsApp.findFirstOrThrow()).productos).toEqual([A.id]);
  });

  it("cuerpo inválido → 400 sin guardar", async () => {
    for (const malo of ["{", { origen: "otro" }, { origen: "lista", productos: Array(31).fill(A.id) }]) {
      expect((await toque(malo)).status).toBe(400);
    }
    expect(await prisma.toqueWhatsApp.count()).toBe(0);
  });

  it("una sola conexión no puede inflar el número → 429", async () => {
    const estados: number[] = [];
    for (let i = 0; i < 61; i++) estados.push((await toque({ origen: "ayuda" }, "10.9.9.9")).status);
    expect(estados.slice(0, 60).every((s) => s === 204)).toBe(true);
    expect(estados[60]).toBe(429);
  });
});

describe("GET /api/admin/toques", () => {
  it("sin sesión → 401; clienta → 403", async () => {
    authMock.mockResolvedValue(null);
    expect((await getToques()).status).toBe(401);
    authMock.mockResolvedValue({ user: { id: "c", rol: "clienta" } });
    expect((await getToques()).status).toBe(403);
  });

  it("admin: total y tonos más pedidos primero", async () => {
    authMock.mockResolvedValue({ user: { id: "a", rol: "admin" } });
    await toque({ origen: "tono", productos: [B.id] });
    await toque({ origen: "lista", productos: [A.id, B.id] });
    await toque({ origen: "ayuda" });
    const res = await getToques();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      total: 3,
      ultimos_7_dias: 3,
      ultimos_30_dias: 3,
      ayuda: 1,
      tonos: [
        { id: B.id, nombre_tono: B.nombre_tono, tipo: B.tipo, toques: 2 },
        { id: A.id, nombre_tono: A.nombre_tono, tipo: A.tipo, toques: 1 },
      ],
    });
  });

  it("separa por periodo", async () => {
    await prisma.toqueWhatsApp.create({
      data: { origen: "ayuda", creado_en: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
    });
    expect(await resumirToques()).toMatchObject({ total: 1, ultimos_7_dias: 0, ultimos_30_dias: 1 });
  });
});
