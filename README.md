# CERVIA · web + PWA + app Android

[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Expo 58](https://img.shields.io/badge/Expo-58-000020?logo=expo&logoColor=white)](https://expo.dev)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> **Rama `feat/app-simple` · demostración.** La app Android se reduce a la barra: abrir, anotar consumos por socio, que cada socio los acepte y descontarlos de su saldo. Precios configurables de los 4 grifos y precio a mano para botellas y catas. Sin login ni Supabase. Ver **[SIMPLE.md](SIMPLE.md)** y las capturas.

Web pública, PWA y app Android para la **Asociación Cervexeira Viguesa**: un local de cata con barra en el centro de Vigo, sin elaboración propia.

![CERVIA · resumen, catas, turnos y stock](propuesta/web-demo.gif)

*Resumen, catas, turnos y stock de la web nueva, con datos de demo.*

## Stack

| Capa | Tecnología |
|---|---|
| Web / PWA | Next.js 16, React 19, TypeScript |
| App Android | Expo 58, React Native 0.88, TypeScript |
| Backend | Supabase: PostgreSQL, Auth, Storage, RLS y RPC |
| Monorepo | npm workspaces (`apps/*`, `packages/*`) |
| Web real | Cloudflare Pages (objetivo) |
| Demo | GitHub Pages (rama `prototipo`) |

## Publicación

- **GitHub**: <https://github.com/JulianGroba/cervia>
- **Web en GitHub Pages**: <https://juliangroba.github.io/cervia/>
- **Demo autocontenida**: <https://juliangroba.github.io/cervia/demo.html>
- **Ramas**:
  - `main`: proyecto completo (propuesta, demo y prototipo).
  - `dev`: desarrollo.
  - `prototipo`: sitio estático publicado en Pages. **No se edita a mano**: se copia desde `main`.

GitHub Pages es estático: la web pública y la demo funcionan, pero **no hay persistencia real** (login, stock y votos se reinician). Para datos compartidos hace falta la API + PostgreSQL (Supabase, Raspberry Pi o VPS).

> Tarjeta social del repositorio: subir [`propuesta/social-preview.png`](propuesta/social-preview.png) en **Settings → Social preview** (1280×640).

## Qué hay aquí

| Ruta | Contenido |
|---|---|
| [`SIMPLE.md`](SIMPLE.md) | **App simple de barra** (esta rama): saldo por socio, aceptación, precios configurables, capturas y cómo probarla |
| [`demo.html`](demo.html) | **Demo todo en uno**: web pública, área de socios y app Android en un solo archivo, sin servidor |
| [`propuesta/web-demo.gif`](propuesta/web-demo.gif) | GIF de portada: resumen, catas, turnos y stock |
| [`propuesta/social-preview.png`](propuesta/social-preview.png) | Imagen 1280×640 para la tarjeta social del repositorio |
| [`PROPUESTA.md`](PROPUESTA.md) | Propuesta completa: alcance, app Android, arquitectura, datos, RGPD, fases y coste real |
| [`propuesta/arquitectura.png`](propuesta/arquitectura.png) | Esquema de arquitectura (web + PWA + app sobre una API) |
| [`prototipo/movil.html`](prototipo/movil.html) | Vista comparada en tres móviles |
| [`propuesta/vista-movil.png`](propuesta/vista-movil.png) | Captura de la vista móvil |
| [`propuesta/turnos.png`](propuesta/turnos.png) | Calendario de turnos de barra |
| [`propuesta/stock.png`](propuesta/stock.png) | Stock de cervezas y carga rápida |
| [`propuesta/barra.png`](propuesta/barra.png) | Consumos, grifos y descuentos |
| [`prototipo/app-android.html`](prototipo/app-android.html) | Concepto de la app Android en modo barra |
| [`prototipo/index.html`](prototipo/index.html) | Web pública |
| [`prototipo/socios.html`](prototipo/socios.html) | Área de socios: agenda, turnos, votaciones, barra, stock, documentos y socios |
| [`scripts/generar-iconos.py`](scripts/generar-iconos.py) | Genera los iconos PNG de la PWA |
| [`scripts/build-readme-gif.py`](scripts/build-readme-gif.py) | Regenera el GIF de portada desde las capturas |
| [`scripts/build-social-preview.py`](scripts/build-social-preview.py) | Regenera la imagen de tarjeta social (1280×640) |
| [`scripts/build-demo.js`](scripts/build-demo.js) | Regenera `demo.html` desde el prototipo |
| [`LICENSE`](LICENSE) | Licencia MIT |
| [`ENGINEERING_STANDARD.md`](ENGINEERING_STANDARD.md) | Estándar normativo adaptado: seguridad, RLS, límites, verificación y ramas |
| [`AGENTS.md`](AGENTS.md) | Fuente de verdad funcional y reglas para agentes |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Arquitectura objetivo: web/PWA + app + Supabase |
| [`docs/SUPABASE.md`](docs/SUPABASE.md) | Persistencia, RLS, límites, backups y puesta en marcha |
| [`docs/CHANGELOG.md`](docs/CHANGELOG.md) | Historial de cambios |
| [`supabase/`](supabase/) | Migración, seed y smoke test de la persistencia |
| [`scripts/test-supabase.ps1`](scripts/test-supabase.ps1) | Validación local de Supabase con Docker |
| [`apps/web`](apps/web) | Web Next.js 16 + React 19: login Supabase y pantallas demo de catas, turnos y stock |
| [`apps/app`](apps/app) | App Android Expo 58 + React Native: prototipo simple de barra (abrir → anotar → aceptar → descontar del saldo) |
| [`packages/core`](packages/core) | Tipos, dinero, reparto, Zod y tests |
| [`packages/ui`](packages/ui) | Tokens de diseño compartidos |

## Estado

- Web pública, área de socios, app Android y demo: **prototipadas**.
- GitHub Pages: **publicado** desde la rama `prototipo`.
- Esquema Supabase: **validado localmente** (PostgreSQL 16, RLS y RPC) y commiteado; falta probarlo en un proyecto real.
- Monorepo de producción: **esqueleto creado** (`apps/web`, `apps/app`, `packages/core`, `packages/ui`).
- `npm run typecheck`, `npm run lint`, `npm test` y `npm run web:build` pasan; la app exporta el bundle Android.
- Login web y app conectado a Supabase; catas, turnos, stock y barra quedan por conectar.
- **Pantallas web de catas, turnos y stock** con datos de demo y navegación completa.
- **Rama `feat/app-simple`**: la app Expo es un prototipo simple de barra (abrir → anotar consumos → el socio acepta → se descuenta de su saldo). Precios configurables de 4 grifos (caña/pinta) y precio a mano para botella/cata. Sin login ni Supabase. Ver [SIMPLE.md](SIMPLE.md).
- Siguiente: validar el flujo simple con la asociación y conectarlo después a Supabase.

## Monorepo

```text
apps/web     Next.js 16 + React 19 + Supabase
apps/app     Expo 58 + React Native (barra simple en esta rama)
packages/core  tipos, dinero, reparto, Zod
packages/ui    tokens
supabase/      migraciones, seed y smoke test
```

```bash
npm install
npm run web:dev          # web en localhost:3000
npm run web:build        # build de producción
npm run app:web          # app móvil en el navegador (Expo web)
npm run app:start        # Expo
npm run app:android      # Android conectado
npm run app:export:web   # estático de la app en apps/app/dist
npm run app:export       # bundle Android
npm run typecheck
npm run lint
npm test
npm run test:supabase    # validación SQL con Docker
```

La web muestra el login de Supabase si existen `NEXT_PUBLIC_*`. Sin claves, enseña un aviso y no falla. La app de esta rama no usa Supabase: es la barra simple con datos locales (ver [SIMPLE.md](SIMPLE.md)).

## Pantallas de la web nueva

Datos de demo, navegación y acciones locales (apuntarse, cargar stock, filtrar). La capa de datos está aislada en `apps/web/src/lib/data.ts` para sustituirla por Supabase sin tocar la UI.

![Resumen del área de socios](propuesta/web-panel.png)
![Catas](propuesta/web-catas.png)
![Turnos de barra](propuesta/web-turnos.png)
![Stock de cervezas](propuesta/web-stock.png)
![Catas en móvil](propuesta/web-movil.png)

La app Android reutilizará la misma lógica; por ahora mantiene el login de esqueleto.

## Documentación y reglas

- [`ENGINEERING_STANDARD.md`](ENGINEERING_STANDARD.md) es **normativo**: se aplica a cualquier cambio.
- [`AGENTS.md`](AGENTS.md) es la fuente funcional y las reglas para agentes.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) define el stack objetivo.
- [`docs/SUPABASE.md`](docs/SUPABASE.md) explica la persistencia, RLS y backups.
- [`docs/CHANGELOG.md`](docs/CHANGELOG.md) registra los cambios relevantes.
- El prototipo (`prototipo/`, `demo.html`) es referencia/demo, **no producción**.
- `service_role` nunca en el frontend; la `anon key` es pública y la seguridad es RLS.
- Datos reales de socios/económicos nunca en el repo.

## Demo en un solo archivo

`demo.html` contiene las tres vistas y todo el CSS/JS dentro. **Se abre con doble clic, sin servidor y sin conexión**: no carga nada de fuera.

- Pestañas: **Web pública**, **Área de socios** y **App Android**.
- Barra de accesos rápidos: catas, turnos, barra, stock, votos, documentos.
- Botón **Vista móvil** para ver la web o el área de socios en un marco de teléfono.
- Enlaces directos:
  - `demo.html?tab=socios`
  - `demo.html?tab=socios&vista=catas&agenda=turnos`
  - `demo.html?tab=app`
  - `demo.html?tab=socios&movil=1`
- Los enlaces internos funcionan: “Acceso socios” de la web abre el área de socios, y los enlaces de vuelta abren la web.

> Dentro de la demo la PWA no se instala (el iframe no registra el service worker). Para probar la instalación real, sirve la carpeta `prototipo/` como se explica abajo.

Si cambias el prototipo, regenera el archivo con:

```bash
node scripts/build-demo.js
```

## Coste

- **Licencias: 0 €** (Next.js, PostgreSQL, Expo, Docker: todo open source).
- **Desarrollo: voluntariado** (0 €); las horas del plan son esfuerzo, no factura.
- **Servidor: 0–6 €/mes** (VPS pequeño o capa gratuita).
- **Google Play: 25 USD una vez**.
- **Dominio: 0 €** si ya es vuestro; si no, se puede usar un subdominio gratuito.
- Sin cuotas de SaaS, sin plugins de pago y sin contratos de mantenimiento: el mantenimiento es voluntario.

## PWA, app Android y Raspberry Pi

- **PWA**: se instala desde Chrome, **0 € de publicación**, offline del shell, QR y push en Android. Es la forma de empezar.
- **App Android**: Play Store, SQLite offline, QR nativo, biometría y push fiable. **25 USD** y algo más de mantenimiento.
- **Misma API** para las dos; la app no sustituye a la web pública.
- **Servidor**: VPS de 0–6 €/mes **o Raspberry Pi en el local**. Con Pi propia, **0 €/mes** (luz aparte).
  - Pi 4/5 + SSD USB + SAI + Cloudflare Tunnel + copia diaria.
  - Si falla internet, la barra puede seguir por red local; la app con SQLite es la más robusta.
- El prototipo ya se instala como PWA; para producción falta la cola offline con IndexedDB.

## Cómo probarlo

Abrir `prototipo/index.html` directamente en el navegador funciona, pero para que se active la PWA (service worker) conviene servirlo:

```bash
python -m http.server 8765 --directory prototipo
```

Luego:

- Web pública: <http://localhost:8765/index.html>
- Área de socios: <http://localhost:8765/socios.html> (los datos de acceso vienen rellenos)
- Sin pantalla de login: <http://localhost:8765/socios.html?demo=1>
- Agenda · turnos: <http://localhost:8765/socios.html?demo=1&vista=catas&agenda=turnos>

## Guion de demo (5 minutos)

1. **Web pública**: hero, qué hace la asociación, cuota de alta de 40 €, local en el centro y votación abierta.
2. **Resumen**: saldo, próxima cata, turnos de la semana y votación pendiente.
3. **Agenda → Turnos**: enseñar el jueves fijo de Mauri y apuntarse a un viernes o sábado libre.
4. **Votaciones**: votar qué cerveza sube al grifo y ver cómo cambian los porcentajes.
5. **Barra**: cobrar a un socio (Brais tiene −50 % por abrir turno), cambiar a invitado (+0,50 €) y compartir una botella entre 5.
6. **Inventario**: cargar 12 unidades, ver subir el contador, descontar con −1 y comprobar el movimiento.

La fecha de la demo es el **viernes 4 de diciembre de 2026**.

## Qué se puede tocar en el prototipo

- Inscribirse y cancelar plaza en una cata.
- Apuntarse a un turno de barra (jueves fijo de Mauri; viernes y sábados libres).
- Votar qué cerveza sube al grifo (y cambiar el voto).
- Cargar stock de cerveza en segundos: formato, unidades y PVP.
- Descontar o reponer unidades con −1 / +1 y ver cómo bajan los contadores.
- Filtrar el catálogo por tipo y formato; ver descripciones y fotos.
- Registrar un consumo de grifo: precio propio de cada grifo, recargo de invitado y descuento automático de quien abre el turno.
- Compartir una botella entre varios socios: 16 € ÷ 5 = 3,20 € por persona.
- Registrar entradas, salidas, ajustes y mermas; el stock se recalcula.
- Buscar socios y documentos.
- Instalar la web como PWA (menú del navegador → “Añadir a pantalla de inicio”).

> Todos los datos son ficticios. No hay backend: el estado vive en memoria y se reinicia al recargar.

## Licencia

MIT © 2026 Julian Groba. Ver [`LICENSE`](LICENSE).

La licencia cubre el código y la documentación. Los datos reales de socios y económicos no forman parte del repositorio.
