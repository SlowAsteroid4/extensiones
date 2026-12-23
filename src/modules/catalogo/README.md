# M-CAT · Catálogo

- `/catalogo` → `ui/catalogo-digital.tsx`: la cortina, los filtros, "Mis tonos" y
  los mensajes de WhatsApp (`ui/mensajes.ts`). Qué tonos abren la portada:
  `ui/portada.ts`.
- `/categoria/[slug]` → `ui/catalogo-cliente.tsx` · `/producto/[slug]` →
  `ui/ficha-cliente.tsx`.
- Los precios y el carrito solo salen con la compra en línea encendida
  (`shared/config/tienda.ts`).

**Frontera (spec §3):** rutas home/categoría/producto, componentes de catálogo y
ficha, testimonios públicos y botón de WhatsApp en el layout. Lee
`Producto` / `VarianteLargo` / `Categoria` / `Testimonio`.
