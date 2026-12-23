import type { Metadata } from "next";
import { CatalogoDigital } from "@/modules/catalogo/ui/catalogo-digital";

export const metadata: Metadata = {
  title: "Catálogo de tonos · Lizzy & Stephy Extensiones",
  description: "Encuentra tu tono de extensiones y pide precio por WhatsApp.",
};

// A1 · Catálogo completo (H01): la clienta ve todos los tonos sin preguntar.
// Vive fuera del grupo (catalogo) porque trae su propia portada y su propio pie
// con WhatsApp; el layout del grupo le pondría un segundo botón debajo.
export default function Catalogo() {
  return <CatalogoDigital />;
}
