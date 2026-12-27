# CERVIA · app simple de barra

Rama **`feat/app-simple`**. La app Android (Expo) queda reducida a lo esencial: **abrir la barra, anotar lo que bebe cada socio, que cada socio lo acepte y descontarlo de su saldo**. Sin login, sin Supabase y sin catas, stock o votaciones en la app. Los datos de esta demo viven solo en el dispositivo.

<p align="center">
  <img src="propuesta/barra-cerrada.png" width="250" alt="Abrir barra: elegir quién abre" />
  <img src="propuesta/barra-abierta.png" width="250" alt="Barra abierta: saldos y pendientes por socio" />
  <img src="propuesta/barra-bea.png" width="250" alt="Anotar a Bea con el −50 % de apertura" />
</p>
<p align="center">
  <img src="propuesta/barra-brais.png" width="250" alt="Anotar a Brais desde los 4 grifos" />
  <img src="propuesta/barra-manual.png" width="250" alt="Precio a mano para una botella" />
  <img src="propuesta/barra-mi-cuenta.png" width="250" alt="Mi cuenta: saldo y aceptación de consumos" />
</p>
<p align="center">
  <img src="propuesta/barra-precios.png" width="250" alt="Configurar precios de los 4 grifos" />
  <img src="propuesta/barra-al-dia.png" width="250" alt="Mi cuenta al día con consumos aceptados" />
  <img src="propuesta/barra-resumen.png" width="250" alt="Resumen de la última barra" />
</p>

La confirmación de cierre está en [`propuesta/barra-cerrar.png`](propuesta/barra-cerrar.png).

## Flujo

1. **Abrir barra** — eliges quién abre (por defecto Bea). Quien abre tiene **−50 %** en sus propias consumiciones.
2. **El que abre anota** — toca a un socio y elige:
   - **4 grifos**, cada uno con su precio de **caña** y **pinta**.
   - **Botella** o **Cata**, escribiendo el precio a mano en ese momento (viene con un precio por defecto que se puede cambiar). Aquí «Cata» es una consumición de mostrador para la demo; las **catas como eventos** van aparte.
3. **El socio acepta** — en la pestaña **«Mi cuenta»**, cada persona ve su saldo, lo que tiene pendiente de aceptar y lo que ya ha aceptado. Pulsa **«Aceptar y descontar X €»** y el importe se descuenta de su saldo.
4. **Saldo por persona** — cada socio tiene su dinero en la cuenta (saldos ficticios para la demo). Lo aceptado va bajando el saldo; si se pasa, queda en negativo y se ve en rojo.
5. **Precios configurables** — botón **Precios** en la cabecera: se editan la caña y la pinta de los 4 grifos y los precios por defecto de botella y cata. Los cambios solo afectan a lo que se anote después; lo ya anotado mantiene su precio.
6. **Deshacer último** — corrige el último consumo **sin aceptar** de ese socio. Lo ya aceptado no se puede deshacer desde la barra.
7. **Cerrar barra** — avisa si queda dinero por aceptar y guarda el resumen en «Última barra». Lo pendiente sigue en la cuenta de cada socio para que lo acepte.

## Precios por defecto (todos editables)

| Grifo | Cerveza (demo) | Caña | Pinta |
|---|---|---:|---:|
| 1 | Ría Pale Ale | 2,50 € | 4,50 € |
| 2 | Maruxeira IPA | 3,00 € | 5,00 € |
| 3 | Ribeira Stout | 3,00 € | 5,00 € |
| 4 | Lager de Beiramar | 2,20 € | 3,80 € |

- **Botella** por defecto: 16,00 € (se puede escribir otro precio al anotar).
- **Cata** por defecto: 3,50 € (se puede escribir otro precio al anotar).

Son precios y socios ficticios de demostración.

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

- `?demo=1` — barra abierta con consumos de ejemplo (unos aceptados y otros pendientes).
- `?demo=1&socio=brais` — abre la cuenta de Brais en la barra.
- `?demo=1&socio=bea` — abre la de Bea (con −50 % de apertura).
- `?demo=1&socio=brais&manual=botella` — abre el precio a mano de una botella.
- `?demo=1&vista=precios` — abre la configuración de precios.
- `?demo=1&vista=cuenta&socio=brais` — «Mi cuenta» de Brais con 10,00 € pendientes de aceptar.
- `?demo=1&vista=cuenta&socio=xoan` — «Mi cuenta» de Xoán, al día (botella aceptada y saldo descontado).
- `?demo=1&vista=cerrar` — confirmación de cierre.
- `?demo=1&vista=resumen` — pantalla cerrada con «Última barra».

Los datos se guardan en `AsyncStorage` (en web, `localStorage`) bajo `cervia.barra.v2`: sesión de barra, saldos y precios. No hay login y no salen del dispositivo. Las URLs con `?demo=1` no guardan cambios.

## Qué incluye y qué no

Incluye:

- Abrir / cerrar barra y elegir quién abre.
- Saldo por socio y «Mi cuenta» para verlo y aceptar consumos.
- Anotar desde 4 grifos (caña/pinta) y botella/cata con precio a mano.
- Precios configurables y persistentes para los 4 grifos, botella y cata.
- Pendiente de aceptar / aceptado, con descuento automático del saldo y −50 % para quien abre.
- Deshacer el último consumo sin aceptar, persistencia local y versión web para enseñarla.

**No incluye** (a propósito en esta rama): login, Supabase, catas como eventos, turnos, stock, votaciones, recargas de saldo, invitados con +0,50 €, botellas compartidas ni pasarela de pago. Las **catas como eventos** (agenda, plazas, precio por cata) irán en su propia sección, como turnos o stock; el botón «Cata» de la barra es solo una consumición de mostrador con precio manual para la demo. El saldo negativo está permitido en la demo; la política real queda por decidir. La app Android de `main` sigue intacta en `551863c`.

## Código

```text
apps/app/App.tsx                 SafeAreaProvider + BarraApp
apps/app/src/barra/
  BarraApp.tsx                   pantalla principal (barra / mi cuenta)
  HojaSocio.tsx                  hoja de barra: grifos, precio a mano, pendientes
  MiCuenta.tsx                   saldo por socio y aceptación de consumos
  ModalPrecios.tsx               configuración de precios
  ModalCerrar.tsx                confirmación de cierre
  Avatar.tsx
  model.ts                       socios, saldos, precios, consumos, aceptación y demo
  storage.ts                     AsyncStorage (sesión + saldos + precios)
propuesta/barra-*.png            capturas de la demo
```

La lógica pura está en `model.ts` y se puede probar sin la UI: `abrirSesion`, `anotarConsumo`, `aceptarConsumos`, `deshacerUltimo`, `cerrarSesion`, `resumenSesion`, `resumenSocio`, `parsePrecio`, `normalizarPrecios` y `crearEstadoDemo`.

## Para conectarla de verdad

1. Sustituir `SOCIOS`, saldos y precios por Supabase.
2. Guardar cada consumo con el socio que abre y el precio aplicado; al aceptarlo, descontar del monedero en una transacción.
3. Mover aceptación, saldos y precios a RPC con RLS (barra/junta para anotar y configurar; cada socio solo para ver y aceptar lo suyo).
4. Añadir recargas de saldo, invitados (+0,50 €), botellas compartidas y política de saldo negativo cuando el flujo simple esté validado.
