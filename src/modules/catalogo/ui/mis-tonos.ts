"use client";
// "Mis tonos": la lista para preguntar por varios en un solo mensaje. Vive en el
// navegador y no pide cuenta (los favoritos de la tienda sí): quien solo está
// viendo el catálogo no se va a registrar.
import { useCallback, useMemo, useSyncExternalStore } from "react";

const CLAVE = "ls-mis-tonos-v1";
const oyentes = new Set<() => void>();
// Si el navegador bloquea localStorage la lista dura lo que dure la página.
let respaldo = "[]";

function leer(): string {
  try {
    return window.localStorage.getItem(CLAVE) ?? respaldo;
  } catch {
    return respaldo;
  }
}

function escribir(ids: string[]): void {
  respaldo = JSON.stringify(ids);
  try {
    window.localStorage.setItem(CLAVE, respaldo);
  } catch {
    // queda en `respaldo`
  }
  oyentes.forEach((avisar) => avisar());
}

function suscribir(avisar: () => void): () => void {
  oyentes.add(avisar);
  window.addEventListener("storage", avisar);
  return () => {
    oyentes.delete(avisar);
    window.removeEventListener("storage", avisar);
  };
}

function interpretar(crudo: string): string[] {
  try {
    const datos: unknown = JSON.parse(crudo);
    return Array.isArray(datos) ? datos.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function useMisTonos(): { ids: string[]; alternar: (id: string) => void } {
  const crudo = useSyncExternalStore(suscribir, leer, () => "[]");
  const ids = useMemo(() => interpretar(crudo), [crudo]);
  const alternar = useCallback((id: string) => {
    const actuales = interpretar(leer());
    escribir(actuales.includes(id) ? actuales.filter((otro) => otro !== id) : [...actuales, id]);
  }, []);
  return { ids, alternar };
}
