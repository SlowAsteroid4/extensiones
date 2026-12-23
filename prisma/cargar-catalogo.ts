// Carga los tonos del catálogo impreso como productos SIN precio.
//
//   npm run db:cargar-catalogo                 → solo dice qué haría
//   npm run db:cargar-catalogo -- --aplicar    → escribe en DATABASE_URL
//
// Nunca pisa nada: los tonos cuya clave ya existe se saltan (aunque la dueña los
// haya editado) y las categorías existentes se quedan como están.
// Lee prisma/catalogo/tonos.json y exige que cada foto esté en public/tonos/.
import "dotenv/config";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { construirCarga } from "./carga-catalogo";

const RAIZ = path.resolve(import.meta.dirname, "..");
const LISTA = path.join(RAIZ, "prisma/catalogo/tonos.json");

async function main() {
  const aplicar = process.argv.includes("--aplicar");
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL no definida.");
  if (!existsSync(LISTA)) throw new Error(`No encontré la lista de tonos en ${LISTA}.`);

  const { categorias, productos } = construirCarga(JSON.parse(readFileSync(LISTA, "utf8")));
  const sinFoto = productos.filter((p) => !existsSync(path.join(RAIZ, "public", p.fotos[0])));
  if (sinFoto.length) throw new Error(`Faltan fotos: ${sinFoto.map((p) => p.clave).join(", ")}`);

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  try {
    const existentes = new Set(
      (await prisma.producto.findMany({ where: { clave: { not: null } }, select: { clave: true } })).map((p) => p.clave)
    );
    const nuevos = productos.filter((p) => !existentes.has(p.clave));

    console.log(`Base: ${new URL(url).host}`);
    console.log(`Tonos en la lista: ${productos.length} · ya cargados: ${productos.length - nuevos.length} · por cargar: ${nuevos.length}`);
    if (!aplicar) {
      console.log("No se escribió nada. Repite con --aplicar para cargarlos.");
      return;
    }

    await prisma.$transaction([
      ...categorias.map(({ id, ...datos }) =>
        prisma.categoria.upsert({ where: { id }, create: { id, ...datos }, update: {} })
      ),
      prisma.producto.createMany({ data: nuevos }),
    ]);
    console.log(`Listo: ${await prisma.producto.count()} productos en la base.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
