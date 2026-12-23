-- Catálogo digital · migración solo aditiva: no toca filas ni columnas existentes.

-- 1) Clave del catálogo impreso (ej. "LA-07"). Nullable: los productos que se
--    capturan a mano en el panel no la llevan.
ALTER TABLE "Producto" ADD COLUMN "clave" TEXT;
CREATE UNIQUE INDEX "Producto_clave_key" ON "Producto"("clave");

-- 2) Un tono puede verse en más de un color (un degradado también es castaño).
ALTER TABLE "Producto" ADD COLUMN "familias_extra" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- 3) Contador de botones de WhatsApp. Sin IP, sin navegador, sin cuenta: solo
--    qué botón se tocó, cuándo y qué tonos llevaba el mensaje.
CREATE TABLE "ToqueWhatsApp" (
    "id" TEXT NOT NULL,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "origen" TEXT NOT NULL,
    "productos" TEXT[] DEFAULT ARRAY[]::TEXT[],

    CONSTRAINT "ToqueWhatsApp_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ToqueWhatsApp_creado_en_idx" ON "ToqueWhatsApp"("creado_en");
