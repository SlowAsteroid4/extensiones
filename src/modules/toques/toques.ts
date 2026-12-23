// M-TOQUES: guarda y resume los toques a los botones de WhatsApp.
import { prisma } from "@/shared/db/client";
import type { OrigenToque } from "@/shared/validacion/toques";

const DIA_MS = 24 * 60 * 60 * 1000;
const TONOS_EN_RESUMEN = 8;

/** Los ids que no existen se descartan: el endpoint es público. */
export async function guardarToque(datos: { origen: OrigenToque; productos: string[] }) {
  const existentes = datos.productos.length
    ? await prisma.producto.findMany({
        where: { id: { in: datos.productos } },
        select: { id: true },
      })
    : [];
  await prisma.toqueWhatsApp.create({
    data: { origen: datos.origen, productos: existentes.map((p) => p.id) },
  });
}

export interface ResumenToques {
  total: number;
  ultimos_7_dias: number;
  ultimos_30_dias: number;
  /** toques en los botones generales, sin un tono en particular */
  ayuda: number;
  tonos: { id: string; nombre_tono: string; tipo: string; toques: number }[];
}

export async function resumirToques(ahora: Date = new Date()): Promise<ResumenToques> {
  const desde = (dias: number) => new Date(ahora.getTime() - dias * DIA_MS);
  const [total, semana, mes, ayuda, tonos] = await Promise.all([
    prisma.toqueWhatsApp.count(),
    prisma.toqueWhatsApp.count({ where: { creado_en: { gte: desde(7) } } }),
    prisma.toqueWhatsApp.count({ where: { creado_en: { gte: desde(30) } } }),
    prisma.toqueWhatsApp.count({ where: { origen: "ayuda" } }),
    prisma.$queryRaw<ResumenToques["tonos"]>`
      SELECT p."id", p."nombre_tono", p."tipo", COUNT(*)::int AS "toques"
      FROM "ToqueWhatsApp" t
      CROSS JOIN LATERAL unnest(t."productos") AS u("producto_id")
      JOIN "Producto" p ON p."id" = u."producto_id"
      GROUP BY p."id"
      ORDER BY COUNT(*) DESC, p."nombre_tono" ASC
      LIMIT ${TONOS_EN_RESUMEN}
    `,
  ]);
  return { total, ultimos_7_dias: semana, ultimos_30_dias: mes, ayuda, tonos };
}
