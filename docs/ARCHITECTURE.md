# Arquitectura de CERVIA

Documento de arquitectura objetivo. El estándar normativo es `ENGINEERING_STANDARD.md`; el estado funcional, `AGENTS.md`.

## Principios

1. Una sola fuente de datos: Supabase Postgres.
2. Web y app son clientes de la misma API; no duplican reglas.
3. Las operaciones críticas son RPC transaccionales.
4. RLS es la frontera de seguridad, no el frontend.
5. El prototipo es referencia/demo, no producción.
6. Coste bajo: Cloudflare Pages + Supabase free; app Play 25 USD.

## Vista general

```text
Web pública / PWA ─┐
                   ├── Supabase (Postgres + Auth + Storage + RLS + RPC)
App Android ───────┘
        │
Cloudflare Pages (frontend estático)
```

- **Supabase**: datos, auth, fotos, funciones.
- **Cloudflare Pages**: sirve el frontend; repo privado.
- **GitHub Pages**: solo demo pública; repo sin datos reales.
- **Google Play**: distribución de la app.

## Estructura

```text
cervia/
├─ apps/
│  ├─ web/            Next.js 16 + React 19 + TypeScript + PWA
│  └─ app/            Expo 58 + React Native + SQLite
├─ packages/
│  ├─ core/           tipos, Zod, precios, stock, reparto, cliente Supabase
│  └─ ui/             tokens y componentes
├─ supabase/
│  ├─ migrations/     SQL versionado + RLS + RPC
│  └─ seed.sql        datos ficticios
├─ scripts/           build-demo, iconos, backups
├─ docs/              arquitectura, Supabase, changelog, runbook
└─ prototipo/         demo/referencia (no producción)
```

**Estado del esqueleto:** `apps/web` compila y tiene login Supabase; `apps/app` exporta bundle Android y tiene login con SecureStore; `packages/core` tiene tipos, dinero, reparto y schemas Zod con tests; `packages/ui` tiene tokens. Las pantallas de negocio y las consultas/RPC quedan por conectar.

## Roles

| Rol | Acceso |
|---|---|
| `anon` | Catas, cervezas, grifos públicos, resultados de votaciones |
| `socio` | Su perfil, monedero, consumos, cuota, turnos, votos, inscripciones |
| `barra` | Cobrar, grifos, stock, turnos; directorio limitado |
| `junta` | Gestión completa, cuotas, documentos, ajustes |
| `service_role` | Solo Edge Functions/CI; nunca cliente |

## Modelo de datos (Supabase)

- **Personas**: `profiles`, `cuotas`, `monedero_movimientos`.
- **Catálogo**: `cervezas`, `existencias`, `proveedores`.
- **Stock**: `movimientos_stock` (ledger), vista `stock_existencias`.
- **Barra**: `grifos`, `turnos`, `consumos`.
- **Catas**: `catas`, `cata_inscripciones`.
- **Votaciones**: `votaciones`, `votacion_opciones`, `votos`.
- **Contenido**: `documentos`.
- **Ajustes**: `ajustes` (recargo, descuento, saldo negativo).

Esquema SQL en `supabase/migrations/` validado localmente con PostgreSQL 16 (RLS y RPC vía `scripts/test-supabase.ps1`). Falta probarlo contra un proyecto Supabase real y conectarlo a la web/app.

## Flujos críticos

### Consumo de grifo

1. La app/web llama `registrar_consumo_grifo`.
2. La RPC valida rol, grifo, formato y stock.
3. Calcula precio base, descuento de turno y recargo de invitado.
4. Descuenta litros del grifo.
5. Inserta consumo y, si procede, movimiento de monedero.
6. Todo en una transacción.

### Botella compartida

1. `registrar_botella(existencia, participantes[], pago)`.
2. Descuenta **una** unidad de stock.
3. Crea N consumos con el mismo `grupo_id`.
4. Reparte precio, redondeo y resto.
5. Invitado: efectivo + recargo. Socio: monedero/efectivo.
6. Descuento de barra solo a la parte de quien abrió turno.
7. Idempotencia por UUID de operación.

### Stock

- `movimientos_stock` con cantidad firmada.
- El stock se calcula; no se edita.
- Carga rápida = entrada; −1/+1 = salida/entrada; corrección = ajuste.
- Mínimos y alertas por vista.

### Turnos

- Jueves: Mauri, fijo.
- Viernes/sábados: libre, una persona por noche.
- Abrir turno activa el descuento del socio apuntado.
- Cerrar turno registra `cerrado_at`.

### Votaciones

- Un voto por socio; upsert hasta el cierre.
- Resultados por función agregada; no se expone quién votó qué.

## Offline (app)

- SQLite local + cola de operaciones.
- Cada operación lleva UUID idempotente.
- Al sincronizar, el servidor rechaza duplicados.
- Stock y monedero se confirman en servidor.
- Cerrar sesión no borra la cola.

## Entornos

| Entorno | Web | Backend | App |
|---|---|---|---|
| Local | `localhost` | Supabase DEV | Expo dev |
| Preview | Cloudflare Pages preview | Supabase DEV | APK interno |
| Producción | Cloudflare Pages | Supabase PROD | Play producción |

- Supabase free permite 2 proyectos: DEV y PROD.
- Región UE.
- Secretos en GitHub Actions/Cloudflare/Supabase, nunca en repo.

## Despliegue

- Web: Cloudflare Pages (repo privado) → preview → producción.
- Demo: GitHub Pages desde `prototipo`; público y sin datos.
- App: Gradle/EAS → interno → cerrado → producción.
- SQL: migración → backup → aplicar en DEV → verificar → PROD.

## Costes

- Dominio: 10–20 €/año.
- Cloudflare Pages: 0 €.
- Supabase free: 0 € (Pro 25 $/mes opcional).
- Google Play: 25 USD una vez.
- Sin servidor propio en la opción recomendada.

## Decisiones pendientes

- Supabase vs Raspberry Pi/VPS.
- Cloudflare Pages vs GitHub Pages para producción.
- Cuota anual, descuento exacto, saldo negativo, turnos por noche.
- App: cuenta personal u organización en Play.
