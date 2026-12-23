import type { Metadata } from "next";
import { EncabezadoSitio, PieSitio } from "@/modules/sitio/ui/chrome";
import { ContactoCliente } from "@/modules/sitio/ui/contacto-cliente";
import { Seccion } from "@/modules/sitio/ui/secciones";
import estilos from "@/modules/sitio/ui/sitio.module.css";
import { NEGOCIO } from "@/shared/config/negocio";

export const metadata: Metadata = {
  title: "Contacto · Lizzy & Stephy Extensiones",
  description: "Escríbenos por WhatsApp para elegir tu tono, pedir precio o preguntar por tu pedido.",
};

// Las que se contestan con lo que la tienda ya hace. Las de la dueña (envíos,
// pago, largos…) se suman desde NEGOCIO.preguntas.
const PREGUNTAS = [
  {
    pregunta: "¿Dónde veo los precios?",
    respuesta: "Por ahora los damos por WhatsApp. Mándanos el nombre o la clave del tono y te decimos precio y largos.",
  },
  {
    pregunta: "¿Puedo preguntar por varios tonos a la vez?",
    respuesta: "Sí. Marca con el corazón los que te gusten en el catálogo y se arma un solo mensaje con todos.",
  },
  {
    pregunta: "¿Cómo sé qué tono me queda?",
    respuesta: "Mándanos una foto de tu cabello con luz de día y te ayudamos a elegir.",
  },
];

export default function Contacto() {
  const { horario, ubicacion, redes, preguntas } = NEGOCIO;
  return (
    <div className="flex min-h-dvh flex-col">
      <EncabezadoSitio />
      <main>
        <ContactoCliente />

        {(horario || ubicacion || redes.length > 0) && (
          <Seccion>
            <div className={estilos.cabeza}>
              <h2>Dónde y cuándo</h2>
            </div>
            <dl className={estilos.datos}>
              {horario && (
                <div>
                  <dt>Horario</dt>
                  <dd>{horario}</dd>
                </div>
              )}
              {ubicacion && (
                <div>
                  <dt>Dónde estamos</dt>
                  <dd>{ubicacion}</dd>
                </div>
              )}
              {redes.length > 0 && (
                <div>
                  <dt>Síguenos</dt>
                  {redes.map((r) => (
                    <dd key={r.url}>
                      <a href={r.url} target="_blank" rel="noopener noreferrer">
                        {r.nombre}
                      </a>
                    </dd>
                  ))}
                </div>
              )}
            </dl>
          </Seccion>
        )}

        <Seccion>
          <div className={estilos.preguntas}>
            <div>
              <h2>Lo que más preguntan</h2>
              {/* eslint-disable-next-line @next/next/no-img-element -- ya viene al tamaño justo */}
              <img src="/sitio/cl-04.webp" alt="" loading="lazy" />
            </div>
            <div>
              {[...PREGUNTAS, ...preguntas].map((p, i) => (
                <details key={p.pregunta} open={i === 0}>
                  <summary>{p.pregunta}</summary>
                  <p>{p.respuesta}</p>
                </details>
              ))}
            </div>
          </div>
        </Seccion>
      </main>
      <PieSitio />
    </div>
  );
}
