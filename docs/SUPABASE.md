# Supabase en CERVIA

Persistencia objetivo: **PostgreSQL + Auth + Storage + RLS + RPC** en Supabase, con la web/PWA en Cloudflare Pages y la app Android en Expo.

> **Estado:** esquema **validado localmente** contra PostgreSQL 16 con un stub de `auth`/`storage`: migración, seed, RLS (anon/socio/barra/junta) y RPC pasan el smoke test. **No está conectado a la web ni probado aún contra un proyecto Supabase real.**

## 1. Crear el proyecto

1. Cuenta en <https://supabase.com> (plan Free).
2. Nuevo proyecto en región **UE** (Frankfurt o Irlanda).
3. Guardar:
   - Project URL: `https://xxxx.supabase.co`
   - `anon public key`
   - `service_role key` (solo servidor/CI; nunca frontend)
4. Plan Free: 2 proyectos (DEV y PROD), 500 MB de base de datos, 1 GB de Storage, 5 GB de egress, 50.000 MAU.
5. El proyecto Free **se pausa tras una semana sin actividad** y **no tiene backups automáticos**.

## 2. Aplicar el esquema

Cuando la migración esté validada:

```bash
# Opción A: SQL Editor del dashboard, pegar la migración.
# Opción B: Supabase CLI
supabase link --project-ref <ref>
supabase db push
```

- Migración: `supabase/migrations/20261129000100_init.sql` (borrador local).
- Seed opcional: `supabase/seed.sql` (datos ficticios).
- No editar una migración ya aplicada en producción: crear otra.

### Validación local

Con Docker (PostgreSQL 16) y un stub de `auth`/`storage`:

```bash
npm run test:supabase
```

El script aplica `supabase/test/stub-local.sql`, la migración, el seed y `supabase/test/smoke.sql`. Cubre:

- privilegios de tabla y función;
- RLS de `anon`, `socio`, `barra` y `junta`;
- consumo de grifo con descuento/recargo;
- botella compartida y reparto;
- stock (carga, ajuste, alta);
- votos, turnos y catas;
- privacidad de costes (`stock_existencias` sin coste y `stock_barra()` protegido).

Pasó en local. Falta repetirlo contra un proyecto Supabase real (auth/JWT/Storage reales) antes de producción.

## 3. Auth y roles

- Activar **Email** en Auth.
- **Desactivar registro público**; altas por invitación.
- Crear usuarios desde el dashboard o con invitación.
- El trigger `handle_new_user` crea el perfil con rol `socio`.
- Asignar roles y números desde SQL:

```sql
update public.profiles
set rol = 'junta', numero = '001'
where email = 'persona@ejemplo.com';
```

- Roles: `socio`, `barra`, `junta`, `admin`.
- MFA (TOTP) recomendado para junta.
- Configurar SMTP propio con el dominio (`hola@cervia.gal`) para correos de auth.

## 4. RLS: qué debe poder cada rol

| Recurso | anon | socio | barra | junta |
|---|---|---|---|---|
| Catas | leer | leer | leer | gestionar |
| Cervezas / grifos públicos | leer | leer | leer | gestionar |
| Perfiles | ❌ | su perfil | directorio limitado | todos |
| Consumos | ❌ | los suyos | todos | todos |
| Monedero | ❌ | el suyo | saldo necesario | todos |
| Cuotas | ❌ | la suya | ❌ | todas |
| Stock / movimientos | ❌ | ❌ | sí | sí |
| Turnos | ❌ | leer/apuntarse | leer/abrir/cerrar | gestionar |
| Votos | ❌ | su voto | su voto | todos |
| Documentos | ❌ | según visibilidad | según rol | todos |

Reglas:

- RLS activado en todas las tablas expuestas.
- `anon` solo lectura pública.
- `service_role` nunca en frontend/app; solo Edge Functions/CI.
- Las RPC validan rol aunque la UI oculte el botón.
- Las vistas públicas no incluyen coste, PII ni saldos.
- `stock_existencias` no incluye coste; el coste solo se obtiene con `stock_barra()`, que exige barra/junta.

## 5. Pruebas RLS y RPC

Probar con cuatro identidades:

1. **anon**: `select` a perfiles/consumos/monedero/cuotas/stock debe fallar o devolver vacío.
2. **socio A**: ve sus datos; no ve los de B; no puede cambiar su rol; no puede insertar consumos ni stock.
3. **barra**: cobra, carga stock, abre/cierra turno; no cambia roles ni cuotas.
4. **junta**: gestiona; las operaciones quedan registradas.

Flujos mínimos:

- consumo de grifo con descuento/recargo;
- botella compartida (una unidad, N filas, reparto);
- stock: carga, −1, ajuste;
- voto único y cierre;
- turno libre/ocupado;
- saldo insuficiente;
- recurso inexistente.

Comandos objetivo:

```bash
supabase db lint
supabase test db
```

## 6. Storage

- Bucket `cervezas` **público** solo para fotos de cerveza.
- Documentos/actas en bucket **privado**; acceso por rol y URL firmada.
- Validar tamaño (máx. 50 MB Free), MIME y extensión.
- Políticas de Storage por rol, no solo de tablas.

## 7. Variables de entorno

Web (Next.js):

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

App (Expo):

```env
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

Solo servidor/CI:

```env
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_DB_URL=
```

- La `anon key` es pública por diseño.
- La `service_role` **nunca** en el bundle web/app ni en el repo.
- `.env` ignorado; `.env.example` versionado.

## 8. Backups (crítico)

Free **no** incluye backups automáticos. Para datos de socios/económicos:

- `pg_dump` diario con la cadena de conexión de Supabase.
- Guardar cifrado en un **repo privado** o almacenamiento privado; nunca en el repo público.
- Retención mínima: 30 días.
- Probar restauración una vez al mes.
- No usar los artifacts de un repo público para dumps.

Ejemplo de workflow (en repo privado):

```yaml
name: Backup Supabase
on:
  schedule: [{ cron: "0 3 * * *" }]
jobs:
  dump:
    runs-on: ubuntu-latest
    steps:
      - run: sudo apt-get update && sudo apt-get install -y postgresql-client
      - run: pg_dump "${{ secrets.SUPABASE_DB_URL }}" -Fc -f backup.dump
      - uses: actions/upload-artifact@v4
        with:
          name: supabase-backup
          path: backup.dump
          retention-days: 30
```

- El backup diario también genera actividad y ayuda a evitar la pausa por inactividad.
- Si el dato es crítico, valorar Supabase Pro (25 $/mes) por backups y no pausa.

## 9. Conectar el frontend

- `apps/web` y `apps/app` ya tienen un **login de esqueleto** con Supabase Auth (email/contraseña); la web usa `@supabase/supabase-js` y la app `expo-secure-store`.
- Sin variables de entorno, ambos muestran un aviso y no fallan.
- Instalar `@supabase/supabase-js`.
- Crear un cliente único.
- `supabase.auth.signInWithPassword` / `signInWithOtp`.
- Leer tablas/vistas con RLS.
- Llamar RPC para operaciones críticas:

```ts
await supabase.rpc("registrar_consumo_grifo", {
  p_socio: socioId,
  p_grifo: 1,
  p_formato: "cana",
  p_pago: "monedero",
  p_invitado: false,
});
```

- No calcular el precio final en el cliente; la RPC lo hace.
- En la app, sesión en `expo-secure-store`, SQLite + cola offline.

## 10. Cuándo pasar a Pi/VPS o Pro

- **Supabase Pro (25 $/mes):** si los datos son críticos, no queréis pausas y queréis backups incluidos.
- **Pi/VPS:** si queréis control total, datos en el local y no depender de un tercero. El esquema es PostgreSQL estándar: `pg_dump` + `pg_restore`.
- **Híbrido:** Supabase para la web y backup local en Pi.

## 11. Checklist de puesta en marcha

- [x] Esquema, seed, RLS y RPC validados en PostgreSQL 16 local (`scripts/test-supabase.ps1`).
- [ ] Repetir RLS/RPC en un proyecto Supabase real (auth/JWT/Storage reales).
- [ ] Proyecto EU creado (DEV y PROD).
- [ ] Migración aplicada y versionada.
- [ ] Seed de demo cargado solo en DEV.
- [ ] Registro público desactivado.
- [ ] Roles y números asignados.
- [ ] RLS probado con anon/socio/barra/junta.
- [ ] RPC probadas (consumo, botella, stock, voto, turno).
- [ ] Storage y políticas probadas.
- [ ] SMTP con el dominio.
- [ ] Backup diario cifrado + restauración probada.
- [ ] `anon key` en el frontend; `service_role` solo servidor.
- [ ] Sin datos reales en el repo.
