"use client";
// CTA de WhatsApp = para DUDAS (regla vinculante 3.D). El número es el de la
// empresa (shared/config/tienda). Cada toque se cuenta, salvo contar={false}.
// Si WhatsApp no abre (popup bloqueado) → toast con número copiable (A1).
import { useState } from "react";
import { Boton } from "@/shared/ui/boton";
import { Toast, ToastDock } from "@/shared/ui/feedback";
import { numeroVisible } from "@/shared/config/tienda";
import { registrarToque } from "@/modules/toques/registrar";
import type { OrigenToque } from "@/shared/validacion/toques";
import { ligaWhatsApp, MENSAJE_AYUDA } from "./mensajes";

export function BotonWhatsApp({
  mensaje = MENSAJE_AYUDA,
  etiqueta = "¿Dudas de tono? Escríbenos",
  size = "md",
  fullWidth = true,
  contar = true,
  origen = "ayuda",
  productos,
}: {
  /** texto prellenado del chat */
  mensaje?: string;
  etiqueta?: string;
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  /** false para mensajes que no son de alguien nuevo (ej. coordinar una entrega) */
  contar?: boolean;
  origen?: OrigenToque;
  /** ids de los tonos que lleva el mensaje */
  productos?: string[];
}) {
  const [toastVisible, setToastVisible] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const visible = numeroVisible();

  const abrir = () => {
    if (contar) registrarToque(origen, productos);
    // Con "noopener" window.open SIEMPRE devuelve null y el aviso de "no pudimos
    // abrir" salía aunque sí abriera; se corta el opener a mano.
    const ventana = window.open(ligaWhatsApp(mensaje), "_blank");
    if (ventana) ventana.opener = null;
    else setToastVisible(true);
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(visible);
      setCopiado(true);
    } catch {
      // el número queda visible en el toast
    }
  };

  return (
    <>
      <Boton variant="whatsapp" size={size} fullWidth={fullWidth} onClick={abrir}>
        {etiqueta}
      </Boton>
      {toastVisible && (
        <ToastDock>
          <Toast
            tone="info"
            message={copiado ? "Número copiado" : `No pudimos abrir WhatsApp. Copia el número: ${visible}`}
            actionLabel="Copiar"
            onAction={copiar}
            onClose={() => {
              setToastVisible(false);
              setCopiado(false);
            }}
          />
        </ToastDock>
      )}
    </>
  );
}
