# AGENTS.md — CERVIA

Fuente de verdad funcional del proyecto. El estándar normativo es `ENGINEERING_STANDARD.md`; la arquitectura objetivo, `docs/ARCHITECTURE.md`; la persistencia, `docs/SUPABASE.md`.

## Proyecto

**CERVIA · Asociación Cervexeira Viguesa** (Vigo). Local de cata con barra, sin elaboración propia.

Objetivo: web pública + área de socios/PWA + app Android para gestionar catas, turnos, votaciones, stock, consumos, monederos y botellas compartidas.

## Estado actual (29 nov 2026)

- Web pública, área de socios y app Android están **prototipadas** en `prototipo/`.
- `demo.html` es una demo autocontenida generada desde el prototipo.
- GitHub Pages publica la rama `prototipo`.
- La persistencia real **no está conectada**. El esquema Supabase está **validado localmente** (PostgreSQL 16, RLS y RPC) y commiteado; falta probarlo en un proyecto Supabase real.
- El monorepo de producción está **esqueletado**: `apps/web` (Next.js), `apps/app` (Expo), `packages/core` y `packages/ui`. Typecheck, lint, tests y build web pasan; la app exporta bundle Android.
- El login de web y app ya usa Supabase Auth. Las pantallas de catas, turnos, barra, stock y votos están pendientes de conectar.
- La web ya tiene pantallas de **catas, turnos y stock** con datos de demo y una capa `apps/web/src/lib/data.ts` preparada para sustituirse por consultas a Supabase.
- **Rama `feat/app-simple`** (demostración, sin mergear): la app Expo se sustituye por un prototipo simple de barra (abrir → anotar desde 4 grifos o botella/cata a mano → el socio acepta en «Mi cuenta» → se descuenta de su saldo), con precios configurables, sin login ni Supabase y con persistencia local (`AsyncStorage`). Las catas como eventos irán aparte, como turnos o stock; el botón «Cata» de la barra es una consumición de mostrador de la demo. Ver `SIMPLE.md`.

## Stack objetivo

| Pieza | Elección |
|---|---|
| Web/PWA | Next.js/React + TypeScript |
| App | Expo + React Native + TypeScript + SQLite |
| Backend | Supabase (Postgres + Auth + Storage + RLS + RPC) |
| Hosting web | Cloudflare Pages (repo privado) |
| Hosting demo | GitHub Pages (repo público, sin datos reales) |
| App | Google Play (25 USD) |
| Dominio | `cervia.gal` (o el que se compre) |

## Ramas

| Rama | Uso |
|---|---|
| `main` | Estable |
| `dev` | Trabajo e integración |
| `prototipo` | Copia estática publicada en Pages; generada, no editar |
| `feat/app-simple` | Rama de demostración: app de barra mínima (abrir → anotar → aceptar → descontar del saldo), sin login ni Supabase |

Flujo: `feat/...` o `fix/...` desde `dev` → PR a `dev` → verificar → `dev` a `main` → regenerar `prototipo` si afecta a la web.

## Comandos actuales

```bash
npm install
npm run web:dev
npm run web:build
npm run app:start
npm run app:export
npm run typecheck
npm run lint
npm test
npm run test:supabase
node --check prototipo/assets/app.js
node scripts/build-demo.js
python -m http.server 8765 --directory prototipo
```

- Abrir `demo.html` directamente para enseñar la demo.
- No editar `demo.html` a mano.
- Iconos: `python scripts/generar-iconos.py` solo si cambian.

## Comandos objetivo

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run build
supabase db lint
supabase test db
```

## Reglas de datos

- Datos reales de socios y económicos **nunca** en el repo, issues, capturas, seeds ni demos.
- La demo y el seed usan datos ficticios; los costes del seed son de ejemplo.
- `service_role` solo en Edge Functions/CI; nunca en web, app o repo.
- La `anon key` es pública; la seguridad es RLS.
- Costes, márgenes, saldos y cuotas solo para el socio implicado, barra o junta.
- Backup de Supabase cifrado/privado; nunca en el repo público.

## Antes de tocar código

1. Leer `ENGINEERING_STANDARD.md`.
2. Leer `docs/ARCHITECTURE.md` y `docs/SUPABASE.md` si afecta a datos.
3. Revisar el patrón existente antes de inventar otro.
4. Si el cambio toca permisos, RLS o dinero: resolver seguridad primero.
5. Actualizar `docs/CHANGELOG.md` si el cambio es relevante.

## Decisiones abiertas

- Supabase free vs Raspberry Pi/VPS.
- Cloudflare Pages vs GitHub Pages para la web real.
- Cuota anual además de la alta de 40 €.
- Descuento de barra exacto y límite por turno.
- Política de saldo negativo.
- Una o dos personas por turno.
- Cuenta personal u organización en Google Play.

## Enlaces

- Propuesta: `PROPUESTA.md`
- Demo: `demo.html`
- Estándar: `ENGINEERING_STANDARD.md`
- Arquitectura: `docs/ARCHITECTURE.md`
- Supabase: `docs/SUPABASE.md`
- Changelog: `docs/CHANGELOG.md`
