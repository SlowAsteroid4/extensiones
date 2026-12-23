"use client";
// Contacto: eliges el motivo y el mensaje de WhatsApp sale casi escrito.
import { useState } from "react";
import { BotonWhatsApp } from "@/modules/catalogo/ui/boton-whatsapp";
import { MENSAJE_AYUDA } from "@/modules/catalogo/ui/mensajes";
import { numeroVisible } from "@/shared/config/tienda";
import estilos from "./sitio.module.css";

const MOTIVOS = [
  { nombre: "Elegir mi tono", mensaje: MENSAJE_AYUDA },
  {
    nombre: "Precio y largos",
    mensaje: "Hola, vi tu catálogo en línea y quiero saber precios y largos. Me interesa el tono: ",
  },
  // Quien ya pidió no es alguien que llegó por la página: no se cuenta.
  { nombre: "Un pedido que ya hice", mensaje: "Hola, tengo una duda de mi pedido. Mi nombre es: ", contar: false },
  { nombre: "Otra cosa", mensaje: "Hola, te encontré en tu página de internet y tengo una pregunta: " },
];

export function ContactoCliente() {
  const [motivo, setMotivo] = useState(MOTIVOS[0]);
  const [mensaje, setMensaje] = useState(MOTIVOS[0].mensaje);
  const [copiado, setCopiado] = useState(false);
  const numero = numeroVisible();

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(numero);
      setCopiado(true);
    } catch {
      // el número está a la vista: se puede copiar a mano
    }
  };

  return (
    <section className={estilos.contacto}>
      <div>
        <h1>¿En qué te ayudamos?</h1>
        <p>Elige un motivo y tu mensaje sale casi escrito.</p>
        <div className={estilos.opciones} role="group" aria-label="Motivo">
          {MOTIVOS.map((m) => (
            <button
              key={m.nombre}
              type="button"
              aria-pressed={m === motivo}
              onClick={() => {
                setMotivo(m);
                setMensaje(m.mensaje);
              }}
            >
              {m.nombre}
            </button>
          ))}
        </div>
      </div>
      <div className={estilos.chat}>
        <label htmlFor="mensaje-contacto">Tu mensaje</label>
        <textarea id="mensaje-contacto" rows={4} value={mensaje} onChange={(e) => setMensaje(e.target.value)} />
        <BotonWhatsApp
          etiqueta="Abrir en WhatsApp"
          size="lg"
          mensaje={mensaje.trim() || MENSAJE_AYUDA}
          contar={motivo.contar ?? true}
        />
        <div className={estilos.numero}>
          <span>{numero}</span>
          <button type="button" onClick={copiar}>
            {copiado ? "Número copiado" : "Copiar número"}
          </button>
        </div>
      </div>
    </section>
  );
}
