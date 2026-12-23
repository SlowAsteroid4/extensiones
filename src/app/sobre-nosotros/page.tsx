import type { Metadata } from "next";
import { BandaAyudaWhatsApp, EncabezadoSitio, PieSitio } from "@/modules/sitio/ui/chrome";
import { CifrasCatalogo } from "@/modules/sitio/ui/cifras-catalogo";
import { Seccion } from "@/modules/sitio/ui/secciones";
import estilos from "@/modules/sitio/ui/sitio.module.css";
import { NEGOCIO } from "@/shared/config/negocio";
import { Boton } from "@/shared/ui/boton";

export const metadata: Metadata = {
  title: "Sobre nosotros · Lizzy & Stephy Extensiones",
  description: "Quiénes somos y cómo te ayudamos a elegir tus extensiones.",
};

const TRATO = [
  { foto: "/sitio/cu-06.webp", titulo: "Ves el tono real", texto: "Las fotos del catálogo son de las extensiones, colgadas y a lo largo." },
  { foto: "/sitio/cl-03.webp", titulo: "Preguntas sin compromiso", texto: "Mándanos los tonos que te gustan y te decimos precio y largos." },
  { foto: "/sitio/ta-10.webp", titulo: "Eliges acompañada", texto: "Si dudas entre dos, te ayudamos a decidir por WhatsApp." },
];

// Historia, foto de equipo y personas salen de NEGOCIO: sin dato no hay sección.
export default function SobreNosotros() {
  const foto = NEGOCIO.fotoEquipo ?? {
    src: "/tonos/inicio-ondas.jpg",
    alt: "Extensiones onduladas en rubio, rosa, castaño y perla",
  };
  return (
    <div className="flex min-h-dvh flex-col">
      <EncabezadoSitio />
      <main>
        <section className={estilos.quienes}>
          <div>
            <h1>Quiénes somos</h1>
            <p>
              Lizzy &amp; Stephy vende extensiones de cabello en México. Aquí puedes ver cada tono y hablar con
              nosotras antes de comprar.
            </p>
            <Boton variant="primary" size="lg" iconRight="arrow-right" href="/catalogo" className={estilos.sobreMagenta}>
              Ver catálogo
            </Boton>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- ya viene al tamaño justo */}
          <img src={foto.src} alt={foto.alt} />
        </section>
        <div className={estilos.cortina}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ya viene al tamaño justo */}
          <img src="/tonos/cortina.jpg" alt="Dieciséis tonos de extensiones colgados lado a lado" />
        </div>

        {NEGOCIO.historia.length > 0 && (
          <Seccion>
            <div className={estilos.historia}>
              <h2>Nuestra historia</h2>
              <div>
                {NEGOCIO.historia.map((parrafo) => (
                  <p key={parrafo}>{parrafo}</p>
                ))}
              </div>
            </div>
          </Seccion>
        )}

        <Seccion>
          <div className={estilos.cabeza}>
            <h2>Cómo te atendemos</h2>
          </div>
          <div className={estilos.trato}>
            {TRATO.map((t) => (
              <div key={t.titulo}>
                {/* eslint-disable-next-line @next/next/no-img-element -- ya viene al tamaño justo */}
                <img src={t.foto} alt="" loading="lazy" />
                <h3>{t.titulo}</h3>
                <p>{t.texto}</p>
              </div>
            ))}
          </div>
        </Seccion>

        <CifrasCatalogo />

        {NEGOCIO.personas.length > 0 && (
          <Seccion>
            <div className={estilos.cabeza}>
              <h2>Quién te contesta</h2>
            </div>
            <div className={estilos.trato}>
              {NEGOCIO.personas.map((p) => (
                <div key={p.nombre}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- ya viene al tamaño justo */}
                  <img src={p.foto} alt={p.nombre} loading="lazy" />
                  <h3>{p.nombre}</h3>
                  <p>{p.papel}</p>
                </div>
              ))}
            </div>
          </Seccion>
        )}
      </main>
      <BandaAyudaWhatsApp />
      <PieSitio />
    </div>
  );
}
