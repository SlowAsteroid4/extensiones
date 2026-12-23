"use client";
// Los tonos del catálogo, por clave, para las páginas de sitio. Es solo para
// poner al día lo que ya se ve: si la API falla, la página se queda como abrió.
import { useEffect, useState } from "react";
import type { ProductoAPI } from "@/modules/catalogo/ui/tipos";

export type TonosPorClave = ReadonlyMap<string, ProductoAPI>;

export function useTonos(): TonosPorClave | null {
  const [tonos, setTonos] = useState<TonosPorClave | null>(null);

  useEffect(() => {
    const control = new AbortController();
    fetch("/api/productos", { signal: control.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`GET /api/productos → ${r.status}`);
        return r.json() as Promise<{ productos: ProductoAPI[] }>;
      })
      .then(({ productos }) => {
        // Los que se capturan en el panel no traen clave: cuentan igual.
        if (productos.length > 0) setTonos(new Map(productos.map((p) => [p.clave ?? p.id, p])));
      })
      .catch(() => {});
    return () => control.abort();
  }, []);

  return tonos;
}
