// Datos de la tienda que NO dependen del entorno. El número vive en el código
// (y no en Vercel) para que publicar un cambio lo aplique completo: es el de la
// empresa, público, y el mismo en todos los entornos.

/** WhatsApp de Lizzy & Stephy: 52 + 10 dígitos, como lo pide wa.me. */
export const WHATSAPP_TIENDA = "523346116390";

/** "523346116390" → "33 4611 6390" (para leer o copiar). */
export function numeroVisible(numero: string = WHATSAPP_TIENDA): string {
  const digitos = numero.replace(/\D/g, "").replace(/^52/, "");
  return digitos.replace(/(\d{2})(\d{4})(\d{4})/, "$1 $2 $3");
}

/**
 * ¿La tienda cobra en línea? Apagado = catálogo digital: se ven los tonos y el
 * precio se pide por WhatsApp. Solo "si" lo enciende: si la variable falta o
 * viene mal escrita, la tienda NO vende. Al ser NEXT_PUBLIC_* se fija en el
 * build, así que cambiarla en Vercel pide redesplegar.
 */
export function compraEnLinea(): boolean {
  return process.env.NEXT_PUBLIC_COMPRA_EN_LINEA === "si";
}
