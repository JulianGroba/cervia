# CERVIA · app simple de barra

Rama **`feat/app-simple`**. La app Android (Expo) queda reducida a lo esencial: **abrir la barra, anotar lo que bebe cada socio y cobrar**. Sin login, sin Supabase y sin catas, stock o votaciones en la app. Los datos de esta demo viven solo en el dispositivo.

<p align="center">
  <img src="propuesta/barra-cerrada.png" width="250" alt="Abrir barra: elegir quién abre" />
  <img src="propuesta/barra-abierta.png" width="250" alt="Barra abierta: lo que debe cada socio" />
  <img src="propuesta/barra-brais.png" width="250" alt="Anotar consumos a Brais" />
</p>
<p align="center">
  <img src="propuesta/barra-bea.png" width="250" alt="Cuenta de Bea con el −50 % de apertura" />
  <img src="propuesta/barra-cerrar.png" width="250" alt="Confirmar cierre con dinero pendiente" />
  <img src="propuesta/barra-resumen.png" width="250" alt="Resumen de la última barra" />
</p>

## Flujo

1. **Abrir barra** — eliges quién abre (por defecto Bea). Quien abre tiene **−50 %** en sus propias consumiciones.
2. **Tocar un socio** — se abre su cuenta con lo que debe ahora y lo que ya pagó.
3. **Anotar consumo** — un toque en Caña, Cata, Pinta, Botella o Refresco suma una unidad a su cuenta. Si es quien abre, el precio ya sale con −50 % y se ve el precio original tachado.
4. **Cobrar** — «Cobrar X €» deja su cuenta pagada y el socio pasa a «Al día». Si vuelve a pedir, se le abre cuenta nueva.
5. **Deshacer último** — corrige el último consumo sin cobrar de ese socio.
6. **Cerrar barra** — avisa si queda dinero por cobrar y guarda el resumen en «Última barra» en la pantalla de apertura.

## Probarla

```bash
npm install
npm run app:web          # app en el navegador (Expo web, móvil primero)
npm run app:start        # Expo para QR / emulador Android
npm run app:android      # abre en Android conectado
npm run app:export:web   # estático en apps/app/dist
npm run app:export       # bundle Android
```

En web, para enseñar la demo sin anotar a mano:

- `?demo=1` — barra abierta con consumos de ejemplo.
- `?demo=1&socio=brais` — abre directamente la cuenta de Brais.
- `?demo=1&socio=bea` — abre la de Bea (con −50 % de apertura).
- `?demo=1&vista=cerrar` — enseña la confirmación de cierre.
- `?demo=1&vista=resumen` — enseña la pantalla cerrada con «Última barra».

Los datos se guardan en `AsyncStorage` (en web, `localStorage`) bajo `cervia.barra.v1`. No hay login y no salen del dispositivo. Los socios, precios y consumos son ficticios.

## Qué incluye y qué no

Incluye:

- Abrir / cerrar barra y elegir quién abre.
- Cuenta por socio con consumos, total pendiente y cobrado.
- Anotar bebidas de un toque, con −50 % automático para quien abre.
- Cobrar por socio, deshacer el último consumo y resumen al cerrar.
- Persistencia local y versión web para enseñarla.

**No incluye** (a propósito en esta rama): login, Supabase, catas, turnos, stock, votaciones, monedero, invitados con +0,50 €, botellas compartidas ni pasarela de pago. La app Android de `main` sigue intacta en `551863c`.

## Código

```text
apps/app/App.tsx                 SafeAreaProvider + BarraApp
apps/app/src/barra/
  BarraApp.tsx                   pantalla principal (cerrada / abierta)
  HojaSocio.tsx                  hoja de cuenta y botones de bebida
  ModalCerrar.tsx                confirmación de cierre
  Avatar.tsx
  model.ts                       socios, bebidas, consumos, totales y demo
  storage.ts                     AsyncStorage
propuesta/barra-*.png            capturas de la demo
```

La lógica pura está en `model.ts` y se puede probar sin la UI: `abrirSesion`, `anotarConsumo`, `cobrarSocio`, `deshacerUltimo`, `cerrarSesion`, `resumenSesion` y `resumenSocio`.

## Para conectarla de verdad

1. Sustituir `SOCIOS` y `BEBIDAS` por socios y precios de Supabase.
2. Crear una sesión de barra al abrir y guardar cada consumo con el socio que abre y el descuento aplicado.
3. Mover el cobro y el cierre a RPC transaccionales con RLS de barra/junta.
4. Añadir invitados (+0,50 €), botellas compartidas y monedero cuando el flujo simple esté validado.
