// Los mensajes con los que llega la gente por WhatsApp. Todos dicen que vienen
// de la página: así la dueña nota, desde su propio chat, que la tienda le trae
// clientas.
import { WHATSAPP_TIENDA } from "@/shared/config/tienda";

interface TonoDeMensaje {
  nombre_tono: string;
  tipo: string;
  clave: string | null;
}

export const MENSAJE_AYUDA =
  "Hola, te encontré en tu página de internet y me gustaría que me ayudes a elegir mi tono.";

function describir(t: TonoDeMensaje): string {
  return `${t.nombre_tono} (${t.tipo.toLowerCase()}${t.clave ? `, clave ${t.clave}` : ""})`;
}

export function mensajeDeTono(t: TonoDeMensaje): string {
  return `Hola, vi tu catálogo en línea y me gustaría más información del tono ${describir(t)}. ¿Me pasas precio y largos?`;
}

export function mensajeDeLista(tonos: TonoDeMensaje[]): string {
  if (tonos.length === 1) return mensajeDeTono(tonos[0]);
  const lineas = tonos.map((t) => `• ${describir(t)}`).join("\n");
  return `Hola, vi tu catálogo en línea y me interesan estos tonos:\n${lineas}\n¿Me pasas precio, largos y disponibilidad?`;
}

export function mensajeDeBusqueda(texto: string, color?: string): string {
  const como = texto.trim() ? ` como "${texto.trim()}"` : "";
  const en = color ? ` en ${color.toLowerCase()}` : "";
  return `Hola, vi tu catálogo en línea y busco un tono${como}${en}. ¿Cuál me recomiendas?`;
}

export function ligaWhatsApp(mensaje: string): string {
  return `https://wa.me/${WHATSAPP_TIENDA}?text=${encodeURIComponent(mensaje)}`;
}
