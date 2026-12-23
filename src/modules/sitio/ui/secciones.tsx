// Átomos de composición para páginas de sitio (Inicio, Sobre nosotros,
// Contacto). Portado de claude_design (site-shared.jsx: Section, Eyebrow,
// SectionHead) a Tailwind + tokens del DS.
import type { ReactNode } from "react";

export function Seccion({
  id,
  bg = "bg-fondo",
  pad = "py-12 lg:py-16",
  children,
}: {
  id?: string;
  bg?: string;
  pad?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={bg}>
      <div className={["mx-auto w-full max-w-[1200px] px-4 lg:px-6", pad].join(" ")}>{children}</div>
    </section>
  );
}

export function Marbete({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <span
      className={[
        "text-eyebrow font-bold uppercase tracking-[0.08em]",
        light ? "text-white/85" : "text-secundario",
      ].join(" ")}
    >
      {children}
    </span>
  );
}

export function CabezaSeccion({
  eyebrow,
  title,
  sub,
  center = false,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
  center?: boolean;
}) {
  return (
    <div className={["mb-8 flex flex-col gap-2", center ? "items-center text-center" : "items-start text-left"].join(" ")}>
      <Marbete>{eyebrow}</Marbete>
      <h2 className="m-0 text-[22px] font-extrabold tracking-[-0.01em] text-text-strong sm:text-[26px] lg:text-[30px]">
        {title}
      </h2>
      {sub && <p className="m-0 max-w-[560px] text-[15px] font-medium leading-[1.55] text-text-muted">{sub}</p>}
    </div>
  );
}
