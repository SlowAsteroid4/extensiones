"use client";
// D5 · Clientas desde tu página: cuántas veces se tocó un botón de WhatsApp y
// qué tonos piden más. Es un conteo de toques, no de mensajes: se dice en la
// pantalla para no prometer de más.
import { useEffect, useState } from "react";
import type { ResumenToques } from "@/modules/toques/toques";
import { EstadoVacio, Esqueleto } from "@/shared/ui/feedback";
import { BarraAdmin, NavAdmin } from "./comunes";

function Cifra({ valor, etiqueta }: { valor: number; etiqueta: string }) {
  return (
    <div className="flex flex-col rounded-lg border border-border bg-fondo p-4">
      <span className="text-[26px] font-extrabold leading-none text-text-strong">{valor}</span>
      <span className="mt-1.5 text-[13px] font-medium text-text-muted">{etiqueta}</span>
    </div>
  );
}

export function ClientasAdmin() {
  const [resumen, setResumen] = useState<ResumenToques | "error" | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let cancelado = false;
    fetch("/api/admin/toques")
      .then((r) => {
        if (!r.ok) throw new Error(`GET /api/admin/toques → ${r.status}`);
        return r.json() as Promise<ResumenToques>;
      })
      .then((datos) => {
        if (!cancelado) setResumen(datos);
      })
      .catch(() => {
        if (!cancelado) setResumen("error");
      });
    return () => {
      cancelado = true;
    };
  }, [intento]);

  const contenido = () => {
    if (resumen === null) return <Esqueleto variant="card" />;
    if (resumen === "error") {
      return (
        <EstadoVacio
          icon="alert"
          title="No pudimos cargar el contador"
          message="Revisa tu conexión e inténtalo otra vez."
          actionLabel="Reintentar"
          onAction={() => {
            setResumen(null);
            setIntento((n) => n + 1);
          }}
        />
      );
    }
    const mayor = Math.max(1, ...resumen.tonos.map((t) => t.toques));
    return (
      <>
        <div className="flex flex-col">
          <span className="text-[72px] font-extrabold leading-none tracking-[-0.04em] text-secundario">
            {resumen.total}
          </span>
          <span className="mt-1 text-[15px] font-semibold text-text-strong">
            {resumen.total === 1 ? "vez que alguien tocó" : "veces que alguien tocó"} un botón de WhatsApp en tu página
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <Cifra valor={resumen.ultimos_7_dias} etiqueta="Últimos 7 días" />
          <Cifra valor={resumen.ultimos_30_dias} etiqueta="Últimos 30 días" />
          <Cifra valor={resumen.ayuda} etiqueta="Pidieron ayuda para elegir" />
        </div>

        {resumen.tonos.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="m-0 text-h2 font-extrabold text-text-strong">Los tonos que más piden</h2>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {resumen.tonos.map((t) => (
                <li key={t.id} className="flex flex-col gap-1">
                  <div className="flex justify-between gap-3 text-[14px] font-semibold text-text-strong">
                    <span>
                      {t.nombre_tono}, {t.tipo}
                    </span>
                    <span>{t.toques}</span>
                  </div>
                  <div
                    className="h-3 min-w-3 rounded-pill bg-primario"
                    style={{ width: `${(t.toques / mayor) * 100}%` }}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="m-0 text-[13px] font-medium leading-[1.5] text-text-muted">
          Se cuenta el botón y el tono, sin guardar datos de quien lo toca. Tocar el botón abre WhatsApp, pero no
          garantiza que manden el mensaje.
        </p>
      </>
    );
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <BarraAdmin title="Clientas desde tu página" />
      <NavAdmin activa="clientas" />
      <div className="mx-auto flex w-full max-w-[720px] flex-1 flex-col gap-6 p-4 lg:p-6">{contenido()}</div>
    </div>
  );
}
