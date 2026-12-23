import { redirect } from "next/navigation";
import { compraEnLinea } from "@/shared/config/tienda";
import { auth } from "@/shared/auth/config";
import { CheckoutPagina } from "@/modules/compra/ui/checkout-pagina";

// B2 · Checkout (H05): invitada o con sesión (el correo sale del token;
// cuenta_id NUNCA viaja en el body — lo resuelve la API con la cookie).
export default async function PaginaCheckout() {
  if (!compraEnLinea()) redirect("/catalogo");
  const sesion = await auth();
  return <CheckoutPagina emailSesion={sesion?.user?.email ?? undefined} />;
}
