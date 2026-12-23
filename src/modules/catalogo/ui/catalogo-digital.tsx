"use client";
// A1 · Catálogo digital: la cortina de tonos, la cuadrícula con filtros y "Mis
// tonos" para preguntar por varios en un solo mensaje de WhatsApp.
// Una sola carga (GET /api/productos): buscar y filtrar ocurre aquí mismo, sin
// esperar a la red en cada toque. Cuando la compra en línea esté encendida, los
// tonos con variantes llevan a su ficha en vez de a WhatsApp.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import NextLink from "next/link";
import { registrarToque } from "@/modules/toques/registrar";
import { useCarrito } from "@/modules/compra/ui/carrito-contexto";
import { compraEnLinea } from "@/shared/config/tienda";
import { slugificar } from "@/shared/texto/slug";
import { EstadoVacio, Esqueleto } from "@/shared/ui/feedback";
import { Icono } from "@/shared/ui/icono";
import { SelectorTema } from "@/shared/ui/selector-tema";
import { etiquetaFamilia, FAMILIAS_TONO } from "@/shared/validacion/familias";
import type { OrigenToque } from "@/shared/validacion/toques";
import estilos from "./catalogo-digital.module.css";
import { formaPorSlug } from "./formas";
import { ligaWhatsApp, MENSAJE_AYUDA, mensajeDeBusqueda, mensajeDeLista, mensajeDeTono } from "./mensajes";
import { useMisTonos } from "./mis-tonos";
import { FOTO_CORTINA, ordenarParaPortada, ordenarTipos, TONOS_CORTINA } from "./portada";
import { capitalizar, type ProductoAPI } from "./tipos";

const TIMEOUT_MS = 15_000;

/** Muestra de color de cada chip (decorativa: el nombre va al lado). */
const COLOR_FAMILIA: Record<string, string> = {
  negros: "#1b1418",
  castaños: "#6b4128",
  rubios: "#dcae62",
  rojizos: "#a3431f",
  grises: "#a9adb5",
  mechas: "repeating-linear-gradient(90deg, #6b4128 0 4px, #dcae62 4px 8px)",
  fantasía: "linear-gradient(135deg, #f0308f, #7d3bb5)",
  degradados: "linear-gradient(#22191c 25%, #d1a566)",
};

type Catalogo = { estado: "cargando" } | { estado: "error" } | { estado: "ok"; tonos: ProductoAPI[] };
type Ventana = { tipo: "tono"; id: string } | { tipo: "lista" } | null;

const familiasDe = (t: ProductoAPI) => [t.familia_tono, ...t.familias_extra];

function coincide(t: ProductoAPI, busqueda: string): boolean {
  const texto = [t.nombre_tono, t.tipo, ...familiasDe(t).map(etiquetaFamilia), t.clave ?? ""].join(" ");
  return slugificar(texto).includes(busqueda);
}

function Foto({ tono, alt }: { tono: ProductoAPI; alt: string }) {
  if (!tono.fotos[0]) return null;
  return (
    // <img> y no next/image: las fotos ya vienen reducidas y las que se suben
    // desde el panel son data-URLs, que el optimizador no procesa.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={tono.fotos[0]} alt={alt} loading="lazy" decoding="async" />
  );
}

function LigaWhatsApp({
  mensaje,
  origen,
  tonos = [],
  etiquetaAria,
  className = "",
  children,
}: {
  mensaje: string;
  origen: OrigenToque;
  tonos?: ProductoAPI[];
  etiquetaAria?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      className={[estilos.wa, className].join(" ")}
      href={ligaWhatsApp(mensaje)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={etiquetaAria}
      onClick={() => registrarToque(origen, tonos.map((t) => t.id))}
    >
      {children}
    </a>
  );
}

function Dialogo({
  etiqueta,
  alCerrar,
  children,
}: {
  etiqueta: string;
  alCerrar: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialogo = ref.current;
    if (dialogo && !dialogo.open) dialogo.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={etiqueta}
      className={estilos.dialogo}
      onClose={alCerrar}
      onClick={(e) => {
        // Un clic directo sobre <dialog> es en el fondo: el contenido lo cubre.
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <button type="button" className={estilos.cerrar} aria-label="Cerrar" onClick={() => ref.current?.close()}>
        ×
      </button>
      {children}
    </dialog>
  );
}

export function CatalogoDigital({ formaInicial }: { formaInicial?: string }) {
  const conCompra = compraEnLinea();
  const { totalPiezas } = useCarrito();
  const { ids: misIds, alternar } = useMisTonos();

  const [catalogo, setCatalogo] = useState<Catalogo>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);
  const [busqueda, setBusqueda] = useState("");
  // La forma (rizadas, onduladas, lacias) junta varios tipos; elegir un tipo la
  // reemplaza.
  const [forma, setForma] = useState(() => formaPorSlug(formaInicial));
  const [tipo, setTipo] = useState("");
  const [familia, setFamilia] = useState("");
  const [ventana, setVentana] = useState<Ventana>(null);

  useEffect(() => {
    let cancelado = false;
    const control = new AbortController();
    const temporizador = setTimeout(() => control.abort(), TIMEOUT_MS);
    fetch("/api/productos", { signal: control.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`GET /api/productos → ${r.status}`);
        return r.json() as Promise<{ productos: ProductoAPI[] }>;
      })
      .then((datos) => {
        if (!cancelado) setCatalogo({ estado: "ok", tonos: ordenarParaPortada(datos.productos) });
      })
      .catch(() => {
        if (!cancelado) setCatalogo({ estado: "error" });
      })
      .finally(() => clearTimeout(temporizador));
    return () => {
      cancelado = true;
      control.abort();
      clearTimeout(temporizador);
    };
  }, [intento]);

  const tonos = useMemo(() => (catalogo.estado === "ok" ? catalogo.tonos : []), [catalogo]);
  const tipos = useMemo(() => ordenarTipos([...new Set(tonos.map((t) => t.tipo))]), [tonos]);
  const familias = useMemo(() => {
    const presentes = new Set(tonos.flatMap(familiasDe));
    return FAMILIAS_TONO.filter((f) => presentes.has(f));
  }, [tonos]);
  const cortina = useMemo(
    () =>
      TONOS_CORTINA.flatMap((clave, lugar) => {
        const tono = tonos.find((t) => t.clave === clave);
        return tono ? [{ tono, lugar }] : [];
      }),
    [tonos]
  );
  const visibles = useMemo(() => {
    const texto = slugificar(busqueda);
    return tonos.filter(
      (t) =>
        (!texto || coincide(t, texto)) &&
        (!forma || forma.tipos.includes(t.tipo)) &&
        (!tipo || t.tipo === tipo) &&
        (!familia || familiasDe(t).includes(familia))
    );
  }, [tonos, busqueda, forma, tipo, familia]);

  // Un tono guardado que ya no está en el catálogo simplemente no aparece.
  const elegidos = misIds.flatMap((id) => tonos.find((t) => t.id === id) ?? []);
  const hayFiltros = busqueda.trim() !== "" || forma !== undefined || tipo !== "" || familia !== "";
  const cerrar = () => setVentana(null);
  const verTono = (t: ProductoAPI) => setVentana({ tipo: "tono", id: t.id });

  const elegirTipo = (opcion: string) => {
    setForma(undefined);
    setTipo(opcion);
  };

  const quitarFiltros = () => {
    setBusqueda("");
    elegirTipo("");
    setFamilia("");
  };

  const accion = (t: ProductoAPI, texto: string) =>
    conCompra && t.variantes.length > 0 ? (
      <NextLink className={estilos.wa} href={`/producto/${t.slug}`}>
        Ver precio y largos
      </NextLink>
    ) : (
      <LigaWhatsApp
        mensaje={mensajeDeTono(t)}
        origen="tono"
        tonos={[t]}
        etiquetaAria={`${texto}: ${t.nombre_tono}, ${t.tipo}, por WhatsApp`}
      >
        <Icono name="whatsapp" size={18} />
        {texto}
      </LigaWhatsApp>
    );

  const ventanaTono = (t: ProductoAPI) => {
    const otros = tonos.filter((o) => o.nombre_tono === t.nombre_tono && o.tipo !== t.tipo);
    return (
      <Dialogo key={t.id} etiqueta={`${t.nombre_tono}, ${t.tipo}`} alCerrar={cerrar}>
        <div className={estilos.ficha}>
          <div className={estilos.foto}>
            <Foto tono={t} alt={`${t.nombre_tono}, ${t.tipo}`} />
          </div>
          <div className={estilos.datos}>
            <h2>{t.nombre_tono}</h2>
            <p className={estilos.suave}>{capitalizar(t.tipo)}</p>
            <dl>
              <div>
                <dt>Color</dt>
                <dd>{familiasDe(t).map(etiquetaFamilia).join(", ")}</dd>
              </div>
              {t.clave && (
                <div>
                  <dt>Clave</dt>
                  <dd>{t.clave}</dd>
                </div>
              )}
            </dl>
            {otros.length > 0 && (
              <>
                <p className={estilos.suave}>Este tono también viene en</p>
                <div className={estilos.otros}>
                  {otros.map((o) => (
                    <button key={o.id} type="button" className={estilos.chip} onClick={() => verTono(o)}>
                      {capitalizar(o.tipo)}
                    </button>
                  ))}
                </div>
              </>
            )}
            {accion(t, "Pedir precio")}
            <button type="button" className={estilos.guardar} onClick={() => alternar(t.id)}>
              {misIds.includes(t.id) ? "Quitar de mis tonos" : "Guardar en mis tonos"}
            </button>
          </div>
        </div>
      </Dialogo>
    );
  };

  const ventanaLista = () => (
    <Dialogo etiqueta="Mis tonos" alCerrar={cerrar}>
      <div className={estilos.datos}>
        <h2>Mis tonos</h2>
        {elegidos.length === 0 ? (
          <p className={estilos.suave}>
            Toca el corazón de los tonos que te gusten y aquí se juntan para preguntar por todos a la vez.
          </p>
        ) : (
          <>
            <p className={estilos.suave}>Se mandan juntos en un solo mensaje.</p>
            <ul className={estilos.lista}>
              {elegidos.map((t) => (
                <li key={t.id}>
                  <Foto tono={t} alt="" />
                  <div>
                    <b>{t.nombre_tono}</b>
                    <small>{capitalizar(t.tipo)}</small>
                  </div>
                  <button type="button" aria-label={`Quitar ${t.nombre_tono}, ${t.tipo}`} onClick={() => alternar(t.id)}>
                    Quitar
                  </button>
                </li>
              ))}
            </ul>
            <LigaWhatsApp mensaje={mensajeDeLista(elegidos)} origen="lista" tonos={elegidos}>
              <Icono name="whatsapp" size={18} />
              Preguntar por WhatsApp
            </LigaWhatsApp>
          </>
        )}
      </div>
    </Dialogo>
  );

  const tonoAbierto = ventana?.tipo === "tono" ? tonos.find((t) => t.id === ventana.id) : undefined;

  return (
    <div className={estilos.pagina}>
      <header className={estilos.portada}>
        <div className={estilos.ancho}>
          <div className={estilos.arriba}>
            <NextLink href="/" className={estilos.marca}>
              Lizzy &amp; Stephy<span>Extensiones México</span>
            </NextLink>
            <div className={estilos.acciones}>
              <SelectorTema tono="sobre-magenta" size={44} />
              {conCompra && (
                <NextLink href="/carrito" className={estilos.mis}>
                  Carrito ({totalPiezas})
                </NextLink>
              )}
              <button type="button" className={estilos.mis} onClick={() => setVentana({ tipo: "lista" })}>
                Mis tonos ({elegidos.length})
              </button>
            </div>
          </div>
          <h1>Encuentra tu tono</h1>
          <p>Marca los que te gusten y pregunta por todos en un solo mensaje de WhatsApp.</p>
        </div>
        {cortina.length > 0 && (
          <>
            <div className={estilos.barra} />
            <div className={estilos.riel} role="group" aria-label="Tonos destacados">
              {cortina.map(({ tono, lugar }) => (
                <button key={tono.id} type="button" onClick={() => verTono(tono)}>
                  <i
                    style={{
                      backgroundImage: `url(${FOTO_CORTINA})`,
                      backgroundSize: `${TONOS_CORTINA.length * 100}% 100%`,
                      backgroundPosition: `${(lugar / (TONOS_CORTINA.length - 1)) * 100}% 0`,
                    }}
                  />
                  <span>{tono.nombre_tono}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </header>

      <main className={estilos.principal}>
        {catalogo.estado === "cargando" && (
          <div className={[estilos.ancho, estilos.cuadricula, estilos.espera].join(" ")}>
            {[0, 1, 2, 3].map((i) => (
              <Esqueleto key={i} variant="card" />
            ))}
          </div>
        )}

        {catalogo.estado === "error" && (
          <div className={[estilos.ancho, estilos.espera].join(" ")}>
            <EstadoVacio
              icon="alert"
              title="No pudimos cargar el catálogo"
              message="Revisa tu conexión e inténtalo otra vez."
              actionLabel="Reintentar"
              onAction={() => {
                setCatalogo({ estado: "cargando" });
                setIntento((n) => n + 1);
              }}
            />
          </div>
        )}

        {catalogo.estado === "ok" && tonos.length === 0 && (
          <div className={[estilos.ancho, estilos.nada].join(" ")}>
            <h2>Estamos preparando el catálogo</h2>
            <p>Escríbenos y te mandamos los tonos que tenemos.</p>
          </div>
        )}

        {tonos.length > 0 && (
          <>
            <div className={estilos.ancho}>
              <div className={estilos.busca}>
                <Icono name="search" size={20} />
                <input
                  type="search"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Busca un tono: miel, 613, steel"
                  aria-label="Busca un tono"
                  autoComplete="off"
                />
              </div>
            </div>
            <div className={estilos.filtros}>
              <div className={estilos.ancho}>
                <div className={estilos.fila} role="group" aria-label="Tipo de extensión">
                  <button type="button" className={estilos.chip} aria-pressed={tipo === "" && !forma} onClick={() => elegirTipo("")}>
                    Todos
                  </button>
                  {forma && (
                    <button type="button" className={estilos.chip} aria-pressed={true} onClick={() => elegirTipo("")}>
                      {forma.nombre}
                    </button>
                  )}
                  {tipos.map((opcion) => {
                    const deEsteTipo = tonos.filter((t) => t.tipo === opcion);
                    return (
                      <button
                        key={opcion}
                        type="button"
                        className={estilos.chip}
                        aria-pressed={tipo === opcion}
                        onClick={() => elegirTipo(tipo === opcion ? "" : opcion)}
                      >
                        <Foto tono={deEsteTipo[0]} alt="" />
                        {capitalizar(opcion)} <small>{deEsteTipo.length}</small>
                      </button>
                    );
                  })}
                </div>
                <div className={estilos.fila} role="group" aria-label="Color">
                  {familias.map((opcion) => (
                    <button
                      key={opcion}
                      type="button"
                      className={estilos.chip}
                      aria-pressed={familia === opcion}
                      onClick={() => setFamilia(familia === opcion ? "" : opcion)}
                    >
                      <i style={{ background: COLOR_FAMILIA[opcion] }} />
                      {etiquetaFamilia(opcion)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className={estilos.ancho}>
              <div className={estilos.cabeza}>
                <h2 aria-live="polite">{visibles.length === 1 ? "1 tono" : `${visibles.length} tonos`}</h2>
                {hayFiltros && (
                  <button type="button" className={estilos.limpiar} onClick={quitarFiltros}>
                    Quitar filtros
                  </button>
                )}
              </div>

              {visibles.length > 0 ? (
                <div className={estilos.cuadricula}>
                  {visibles.map((t) => (
                    <article key={t.id} className={estilos.tono}>
                      <button
                        type="button"
                        className={estilos.foto}
                        aria-label={`Ver ${t.nombre_tono}, ${t.tipo}`}
                        onClick={() => verTono(t)}
                      >
                        <Foto tono={t} alt="" />
                      </button>
                      <button
                        type="button"
                        className={estilos.corazon}
                        aria-pressed={misIds.includes(t.id)}
                        aria-label={`Guardar ${t.nombre_tono}, ${t.tipo}`}
                        onClick={() => alternar(t.id)}
                      >
                        <Icono name="heart" size={22} />
                      </button>
                      <h3>{t.nombre_tono}</h3>
                      <p>{capitalizar(t.tipo)}</p>
                      {accion(t, "Pedir precio")}
                    </article>
                  ))}
                </div>
              ) : (
                <div className={estilos.nada}>
                  <h2>No tenemos ese tono a la vista</h2>
                  <p>Pregúntanos y te decimos cuál se le parece más.</p>
                  <LigaWhatsApp
                    mensaje={mensajeDeBusqueda(busqueda, familia ? etiquetaFamilia(familia) : undefined)}
                    origen="ayuda"
                  >
                    Preguntar por WhatsApp
                  </LigaWhatsApp>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      <footer className={estilos.pie}>
        <div className={estilos.ancho}>
          <div>
            <h2>¿No sabes cuál va contigo?</h2>
            <p>Escríbenos por WhatsApp y te ayudamos a elegir antes de comprar.</p>
          </div>
          <LigaWhatsApp mensaje={MENSAJE_AYUDA} origen="ayuda">
            Pedir ayuda con mi tono
          </LigaWhatsApp>
        </div>
      </footer>

      {elegidos.length > 0 && (
        <div className={estilos.seleccion}>
          <button type="button" onClick={() => setVentana({ tipo: "lista" })}>
            {elegidos.length === 1 ? "1 tono elegido" : `${elegidos.length} tonos elegidos`}
          </button>
          <LigaWhatsApp mensaje={mensajeDeLista(elegidos)} origen="lista" tonos={elegidos}>
            Preguntar precio
          </LigaWhatsApp>
        </div>
      )}

      {tonoAbierto && ventanaTono(tonoAbierto)}
      {ventana?.tipo === "lista" && ventanaLista()}
    </div>
  );
}
