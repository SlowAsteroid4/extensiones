# M-TOQUES · Contador de WhatsApp

Cuenta cuántas veces se toca un botón de WhatsApp desde la página, para que la
dueña vea si la tienda le está trayendo gente (`/admin/clientas`).

- `registrar.ts` (cliente): avisa el toque sin frenar la apertura de WhatsApp.
- `toques.ts` (servidor): guarda y resume.
- **No guarda datos de quien toca**: ni IP, ni navegador, ni cuenta. La IP solo
  pasa por el rate limit en memoria.
- Es un conteo de toques, no de mensajes: abrir WhatsApp no garantiza que lo
  manden.
