"use client";
// Avisa al servidor que alguien tocó un botón de WhatsApp. Va en segundo plano y
// se traga los errores: el conteo NUNCA debe estorbar a quien quiere escribir.
// sendBeacon sobrevive aunque el celular salte de inmediato a la app.
import { MAX_TONOS_POR_MENSAJE, type OrigenToque } from "@/shared/validacion/toques";

export function registrarToque(origen: OrigenToque, productos: string[] = []): void {
  try {
    const cuerpo = JSON.stringify({ origen, productos: productos.slice(0, MAX_TONOS_POR_MENSAJE) });
    const enviado = navigator.sendBeacon?.("/api/toques", new Blob([cuerpo], { type: "application/json" }));
    if (enviado) return;
    void fetch("/api/toques", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: cuerpo,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // sin conexión o navegador viejo: se pierde el conteo, no el mensaje
  }
}
