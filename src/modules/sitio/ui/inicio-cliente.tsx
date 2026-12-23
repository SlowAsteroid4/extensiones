"use client";
// Inicio (propuesta "Tres formas", dic-2026): se entra por la forma del cabello
// y de ahí al catálogo. Las fotos son del catálogo de la tienda. Los testimonios
// siguen viniendo de /api/testimonios y no salen mientras no haya.
import { useEffect, useState } from "react";
import NextLink from "next/link";
import { Boton } from "@/shared/ui/boton";
import { CardTestimonio } from "@/shared/ui/producto";
import { FORMAS } from "@/modules/catalogo/ui/formas";
import { capitalizar, type TestimonioAPI } from "@/modules/catalogo/ui/tipos";
import { BotonWhatsApp } from "@/modules/catalogo/ui/boton-whatsapp";
import { EncabezadoSitio, PieSitio, BandaAyudaWhatsApp } from "./chrome";
import { CabezaSeccion, Seccion } from "./secciones";
import { useTonos, type TonosPorClave } from "./tonos";
import estilos from "./sitio.module.css";

const TURNO_MS = 4200;

/** Un mismo nombre de tono en varios tipos: [tipo, clave]. */
const COMPARABLES: readonly { nombre: string; en: readonly (readonly [string, string])[] }[] = [
  { nombre: "Cobrizo Claro", en: [["lacias", "LA-07"], ["onduladas", "ON-03"], ["curly crochet", "CU-03"], ["clip lacia", "CL-11"]] },
  { nombre: "Praline", en: [["lacias", "LA-31"], ["onduladas", "ON-31"], ["curly crochet", "CU-11"], ["clip lacia", "CL-12"]] },
  { nombre: "Ombre Grey", en: [["lacias", "LA-25"], ["onduladas", "ON-10"], ["curly crochet", "CU-12"], ["clip ondulada", "CL-04"]] },
  { nombre: "Cobrizo Oscuro", en: [["lacias", "LA-08"], ["onduladas", "ON-02"], ["curly crochet", "CU-02"], ["tape", "TA-05"]] },
  { nombre: "Steel", en: [["lacias", "LA-22"], ["onduladas", "ON-05"], ["tape", "TA-02"], ["clip ondulada", "CL-05"]] },
];

const CINTA = [
  "CU-03", "LA-42", "CL-03", "ON-27", "LA-06", "CU-05", "TA-05",
  "CU-17", "LA-40", "CL-07", "TA-09", "CU-15", "LA-09", "ON-26",
];

const PASOS = [
  { titulo: "Elige tus tonos", texto: "Márcalos en el catálogo. Pueden ser varios." },
  { titulo: "Manda tu lista", texto: "El mensaje de WhatsApp ya va escrito con el nombre y la clave." },
  { titulo: "Recibe tu precio", texto: "Te contestamos con precio, largos y disponibilidad." },
];

const fotoDe = (clave: string, tonos: TonosPorClave | null) => tonos?.get(clave)?.fotos[0] ?? `/tonos/${clave}.jpg`;

/** Antes de saber qué hay en el catálogo se muestran todos; después, solo los que siguen. */
const sigue = (clave: string, tonos: TonosPorClave | null) => !tonos || tonos.has(clave);

function Portada({ tonos }: { tonos: TonosPorClave | null }) {
  const [abierta, setAbierta] = useState(0);
  const [turnando, setTurnando] = useState(true);

  useEffect(() => {
    if (!turnando || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const reloj = setInterval(() => {
      if (!document.hidden) setAbierta((i) => (i + 1) % FORMAS.length);
    }, TURNO_MS);
    return () => clearInterval(reloj);
  }, [turnando]);

  const abrir = (i: number) => {
    setTurnando(false);
    setAbierta(i);
  };

  const cuantos = (tipos: readonly string[]) =>
    tonos ? [...tonos.values()].filter((t) => tipos.includes(t.tipo)).length : null;

  return (
    <section>
      <div className={estilos.titulo}>
        <h1>¿Rizado, ondulado o lacio?</h1>
        <div>
          <p>Empieza por la forma. Después eliges tu tono y te pasamos el precio por WhatsApp.</p>
          <BotonWhatsApp etiqueta="¿Dudas de tono? Escríbenos" size="lg" fullWidth={false} />
        </div>
      </div>
      <div className={estilos.paneles} data-quieto={!turnando || undefined}>
        {FORMAS.map((forma, i) => {
          const total = cuantos(forma.tipos);
          return (
            <NextLink
              key={forma.slug}
              href={`/catalogo?forma=${forma.slug}`}
              className={estilos.panel}
              data-abierto={i === abierta || undefined}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") abrir(i);
              }}
              onFocus={() => abrir(i)}
            >
              {forma.fotos.map((foto) => (
                // eslint-disable-next-line @next/next/no-img-element -- ya viene al tamaño justo
                <img key={foto} src={foto} alt="" />
              ))}
              <span>
                <b>{forma.nombre}</b>
                <small>
                  {capitalizar(forma.tipos.join(", ").replace(/, ([^,]*)$/, " y $1"))}
                  {total !== null && `: ${total} ${total === 1 ? "tono" : "tonos"}`}
                </small>
              </span>
            </NextLink>
          );
        })}
      </div>
      {turnando && (
        <button type="button" className={estilos.detener} onClick={() => setTurnando(false)}>
          Detener el movimiento
        </button>
      )}
    </section>
  );
}

function MismoTono({ tonos }: { tonos: TonosPorClave | null }) {
  const [nombre, setNombre] = useState(COMPARABLES[0].nombre);
  // Con menos de dos no hay nada que comparar.
  const opciones = COMPARABLES.map((c) => ({ nombre: c.nombre, en: c.en.filter(([, clave]) => sigue(clave, tonos)) }))
    .filter((c) => c.en.length > 1);
  const elegido = opciones.find((c) => c.nombre === nombre) ?? opciones[0];
  if (!elegido) return null;

  return (
    <Seccion>
      <div className={estilos.cabeza}>
        <h2>El mismo tono cambia con la forma</h2>
        <p>Compáralo antes de decidir.</p>
      </div>
      <div className={estilos.opciones} role="group" aria-label="Tono">
        {opciones.map((c) => (
          <button key={c.nombre} type="button" aria-pressed={c === elegido} onClick={() => setNombre(c.nombre)}>
            {c.nombre}
          </button>
        ))}
      </div>
      <div className={estilos.comparar}>
        {elegido.en.map(([tipo, clave]) => (
          <figure key={clave}>
            {/* eslint-disable-next-line @next/next/no-img-element -- las del panel son data-URLs */}
            <img src={fotoDe(clave, tonos)} alt={`${elegido.nombre}, ${tipo}`} loading="lazy" />
            <figcaption>{capitalizar(tipo)}</figcaption>
          </figure>
        ))}
      </div>
    </Seccion>
  );
}

function BandaColores() {
  return (
    <section className={estilos.colores}>
      {/* eslint-disable-next-line @next/next/no-img-element -- ya viene al tamaño justo */}
      <img
        src="/tonos/inicio-tonos.jpg"
        alt="Extensiones rizadas y onduladas en rubio, rosa, cobrizo y castaño"
        loading="lazy"
      />
      <div>
        <h2>Del negro al rubio, y todo lo que hay en medio</h2>
        <Boton variant="primary" size="lg" iconRight="arrow-right" href="/catalogo">
          Ver catálogo
        </Boton>
      </div>
    </section>
  );
}

function Cinta({ tonos }: { tonos: TonosPorClave | null }) {
  const claves = CINTA.filter((clave) => sigue(clave, tonos));
  if (claves.length === 0) return null;
  // Decorativa. Va dos veces para que la vuelta no se note.
  return (
    <div className={estilos.cinta} aria-hidden="true">
      <div>
        {[...claves, ...claves].map((clave, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- las del panel son data-URLs
          <img key={i} src={fotoDe(clave, tonos)} alt="" loading="lazy" />
        ))}
      </div>
    </div>
  );
}

function ComoSePide() {
  return (
    <Seccion>
      <div className={estilos.cabeza}>
        <h2>Cómo se pide</h2>
      </div>
      <ol className={estilos.pasos}>
        {PASOS.map((p) => (
          <li key={p.titulo}>
            <h3>{p.titulo}</h3>
            <p>{p.texto}</p>
          </li>
        ))}
      </ol>
    </Seccion>
  );
}

function Testimonios() {
  const [testimonios, setTestimonios] = useState<TestimonioAPI[]>([]);

  useEffect(() => {
    fetch("/api/testimonios")
      .then((r) => (r.ok ? (r.json() as Promise<TestimonioAPI[]>) : []))
      .then((lista) => setTestimonios(Array.isArray(lista) ? lista : []))
      .catch(() => setTestimonios([]));
  }, []);

  if (testimonios.length === 0) return null;

  return (
    <Seccion bg="bg-surface-muted">
      <CabezaSeccion eyebrow="Lo que dicen" title="Clientas que ya encontraron su tono" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {testimonios.map((t) => (
          <CardTestimonio key={t.id} name={t.nombre} text={t.texto} />
        ))}
      </div>
    </Seccion>
  );
}

export function InicioCliente() {
  const tonos = useTonos();
  return (
    <div className="flex min-h-dvh flex-col">
      <EncabezadoSitio />
      <main>
        <Portada tonos={tonos} />
        <MismoTono tonos={tonos} />
        <BandaColores />
        <Cinta tonos={tonos} />
        <ComoSePide />
        <Testimonios />
      </main>
      <BandaAyudaWhatsApp />
      <PieSitio />
    </div>
  );
}
