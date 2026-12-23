import { redirect } from "next/navigation";
import { compraEnLinea } from "@/shared/config/tienda";
import { CarritoPagina } from "@/modules/compra/ui/carrito-pagina";

// B1 · Carrito (H04, H19) — vive en el cliente (estado + localStorage).
export default function PaginaCarrito() {
  if (!compraEnLinea()) redirect("/catalogo");
  return <CarritoPagina />;
}
