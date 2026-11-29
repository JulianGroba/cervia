# Estándar de ingeniería de CERVIA

Revisión: 29 de noviembre de 2026. Documento normativo para implementación, revisión y entrega.

Estándar obligatorio para cualquier cambio, funcionalidad, fix, refactor, integración o evolución del proyecto.

Aplica a:

- desarrolladores humanos
- cualquier agente o asistente que modifique el repositorio

Este documento define reglas operativas, no recomendaciones blandas. Está adaptado del estándar de BimNova manteniendo la misma lógica de seguridad, contratos, límites y verificación, pero con el stack real de CERVIA: **web estática/PWA + Supabase + app Android (Expo)**.

---

## 1. Scope

Aplica a todo el repositorio:

- `apps/web` — web pública, área de socios y PWA (objetivo).
- `apps/app` — app Android con Expo (objetivo).
- `packages/core` — tipos, validación, precios, stock y reglas compartidas.
- `packages/ui` — tokens y componentes compartidos.
- `supabase/migrations`, `supabase/functions`, `supabase/seed.sql`.
- `scripts/`, `docs/`, `.github/`.
- La documentación técnica que condicione implementación.

**Excepción controlada — prototipo:** `prototipo/` y `demo.html` son una **referencia funcional/demo**, no la aplicación de producción. Están exentos de las reglas de TypeScript, arquitectura y tamaño, pero:

- no se añaden features nuevas solo al prototipo si la app real ya existe;
- `demo.html` es generado: no se edita a mano;
- cualquier cambio en el prototipo se regenera con `node scripts/build-demo.js`;
- la rama `prototipo` es una **copia de publicación** de GitHub Pages, no se edita directamente.

Fuente de verdad funcional: `AGENTS.md`. Arquitectura objetivo: `docs/ARCHITECTURE.md`. Persistencia: `docs/SUPABASE.md`. Historia: `docs/CHANGELOG.md`.

---

## 2. Priority Order

Cuando haya conflicto entre objetivos, el orden de decisión es:

1. seguridad
2. integridad de datos
3. control de acceso correcto
4. privacidad de datos personales y económicos
5. claridad arquitectónica
6. mantenibilidad
7. observabilidad
8. ergonomía de desarrollo
9. velocidad de entrega

---

## 3. Mandatory Rules

### 3.1 Security

#### MUST

- Toda autorización crítica se resuelve **en Supabase** (RLS o RPC `security definer`) o en una Edge Function, nunca en el frontend.
- Toda tabla expuesta debe tener **RLS activado** y políticas explícitas.
- Toda operación crítica (consumo, botella compartida, stock, monedero, votos, turnos, cuotas) debe validar identidad, rol y alcance del recurso.
- Usar `auth.uid()` y perfiles/roles de base de datos como autoridad; no confiar en flags de UI, `localStorage`, query params ni cabeceras del cliente.
- La `service_role` key solo puede vivir en Edge Functions/CI con secretos. **Nunca** en web, app, repo ni logs.
- La `anon key` es pública por diseño; la seguridad depende de RLS, no de esconderla.
- Todo secreto debe vivir fuera del código fuente (`.env` ignorado, GitHub Actions Secrets).
- Toda subida debe validar tamaño, tipo MIME, extensión y nombre; nunca confiar en el nombre del cliente.
- Los documentos/actas van en bucket privado; solo las fotos de cerveza pueden ser públicas.
- Toda invitación es de un solo uso, con caducidad, guardada hasheada y consumida en una transacción.
- Fallar cerrado: si no está claro que el acceso es válido, denegar.

#### MUST NOT

- No aceptar `socio_id`, `rol`, `owner` o `importe` como verdad sin validarlos contra la sesión y el recurso.
- No usar `service_role` en el frontend ni en la app Android.
- No loggear contraseñas, tokens, cookies, cabeceras de auth, correos completos ni datos económicos.
- No introducir endpoints/RPC “temporales” sin control de acceso.
- No usar listados globales para flujos que requieren scope por socio.
- No confundir CORS/CSP con autorización.
- No exponer costes, márgenes, saldos o datos personales en vistas públicas.
- No commitear `.env`, claves, certificados ni dumps de base de datos.

#### SHOULD

- Centralizar helpers de rol (`es_junta`, `es_barra`, `mi_saldo`) y reutilizarlos.
- Probar RLS con los cuatro roles: `anon`, `socio`, `barra`, `junta`.
- Revisar permisos de Storage y de vistas, no solo de tablas.

---

### 3.2 Data and Economic Privacy

#### MUST

- Datos personales (nombre, email, teléfono) y económicos (costes, márgenes, saldos, cuotas) solo para el socio implicado, barra o junta.
- Las vistas públicas (`grifos_publicos`, catas, votaciones) no incluyen coste, PII ni saldos.
- El directorio de socios expone solo `numero`, `nombre`, `rol` y `activo`; nunca email, teléfono, monedero o consumo.
- Los datos reales de socios **no se commitean**; el seed y la demo usan datos ficticios.
- Los costes del seed son de ejemplo y deben estar marcados como ficticios.
- Las copias de seguridad se guardan cifradas o en un repositorio privado; nunca en el repo público.
- Toda operación económica relevante deja rastro (consumo, movimiento de monedero, ajuste de stock).

#### MUST NOT

- No usar datos reales en `prototipo/`, `demo.html`, tests, issues o capturas.
- No publicar dumps, exportaciones CSV ni capturas con datos de socios.
- No mostrar el saldo o los consumos de un socio a otro socio.

---

### 3.3 Validation and Contracts

#### MUST

- TypeScript en web y app; `Zod` para formularios, respuestas y variables de entorno.
- Parámetros de RPC tipados y validados en SQL (enums, límites, nulabilidad).
- Importes y cantidades con `numeric`, nunca `float`.
- Nombres de tablas/columnas en `snake_case`; tipos y props en `camelCase`.
- Contratos explícitos para payloads de RPC y respuestas de API.
- Validar formato, longitud, rango y nulabilidad antes de tocar datos.

#### MUST NOT

- No usar `any` en TypeScript salvo encapsulación de librería externa justificada.
- No usar JSON libre en zonas de negocio estables.
- No hacer parsing ad hoc si ya existe un esquema Zod o un tipo.
- No aceptar cantidades negativas, importes fuera de rango o enums desconocidos.

---

### 3.4 Error Handling and Observability

#### MUST

- Todo error visible al usuario debe mostrarse en UI o registrarse con contexto.
- Las operaciones remotas críticas dejan traza mínima: acción, recurso, usuario/sesión si aplica y resultado.
- Distinguir **error de carga** de **colección vacía**.
- En la app, los errores de la cola offline se muestran y no se descartan en silencio.
- Todo `catch` aporta contexto o se justifica con un comentario corto.

#### MUST NOT

- No usar `catch {}` ni `try/catch` que trague errores en flujos críticos.
- No silenciar fallos que puedan dejar stock, monedero o caja descuadrados.
- No loggear tokens, contraseñas, PII ni payloads económicos completos.
- No mostrar “0 consumos” cuando en realidad falló la red.

---

### 3.5 Architecture

#### MUST

- Separar UI, estado, acceso a datos y reglas de negocio.
- Las reglas críticas (precio, descuento, recargo, reparto de botella, stock) viven en SQL/RPC o `packages/core`, no duplicadas en cada pantalla.
- Mantener clientes de Supabase por dominio (`socios`, `barra`, `stock`, `votos`, `catas`).
- Componentes/hook con responsabilidad clara.
- Las operaciones multi-paso usan una transacción/RPC; nunca varias escrituras sueltas desde el cliente.

#### MUST NOT

- No meter lógica larga de negocio dentro de componentes o páginas.
- No crear páginas monstruo con render, fetch, permisos, borradores, modales y navegación a la vez.
- No duplicar precios/reglas entre web y app.
- No escribir directamente en `consumos`, `monedero_movimientos` o `movimientos_stock` desde el cliente.

---

### 3.6 Project Structure (CERVIA)

#### MUST

- `apps/web`: Next.js/React o Vite; web pública + área de socios + PWA.
- `apps/app`: Expo/React Native; app Android.
- `packages/core`: tipos, Zod, precios, reparto, formateo y cliente API compartido.
- `packages/ui`: tokens y componentes compartidos.
- `supabase/migrations`: migraciones SQL versionadas.
- `supabase/functions`: solo lógica privilegiada que no quepa en RPC.
- `docs/`: arquitectura, Supabase, changelog y runbook.
- El prototipo (`prototipo/`, `demo.html`) queda como referencia y demo, no como producción.

#### MUST NOT

- No importar código de `apps/web` desde `apps/app` ni al revés; lo común va a `packages/`.
- No poner reglas de negocio en `packages/ui` (solo presentación).
- No editar `demo.html` ni la rama `prototipo` a mano.
- No añadir features nuevas solo al prototipo cuando exista la app real.

---

### 3.7 Stock, Consumption and Money

#### MUST

- El stock se calcula desde `movimientos_stock`; no se edita a mano.
- Corregir stock = movimiento de ajuste con motivo, usuario y fecha.
- Cobrar un grifo o una botella = una RPC transaccional; o se guarda todo, o nada.
- El precio se congela en el consumo; un cambio posterior de tarifa no reescribe el historial.
- La botella compartida descuenta **una** unidad de stock, aunque la paguen N personas.
- El reparto se redondea al céntimo; el resto queda registrado.
- El invitado suma el recargo configurado y paga en efectivo; no usa monedero.
- El descuento de barra se aplica solo a la persona que abrió el turno y a su consumición.
- Cada consumo/operación offline lleva UUID idempotente para no cobrar dos veces al sincronizar.
- El cierre de caja registra esperado, contado y diferencia.

#### MUST NOT

- No calcular el precio en el cliente y enviarlo como verdad.
- No permitir saldo negativo salvo que `permitir_saldo_negativo` esté activo.
- No compartir una botella sin grupo transaccional e idempotencia.
- No mezclar merma con venta.

---

## 4. Layer Rules

### 4.1 Web / PWA

#### MUST

- Web pública con SEO y contenido estático cuando sea posible.
- Área de socios y barra cargan datos autenticados de Supabase.
- Estados de carga, error, vacío y sin permiso explícitos.
- PWA instalable, service worker versionado y sin cachear respuestas privadas de forma compartida.
- Vista móvil revisada a ≤ 640 px.

#### MUST NOT

- No cachear datos de socios en el service worker de forma que se mezclen entre sesiones.
- No guardar tokens en `localStorage` si se puede usar cookie segura o almacenamiento del SDK.
- No mostrar datos privados en HTML estático generado.

### 4.2 Android App (Expo)

#### MUST

- Sesión en `expo-secure-store`; nunca en AsyncStorage plano.
- SQLite + cola de operaciones con UUID y reintentos.
- QR de carné y barril con cámara nativa.
- Biometría opcional para abrir la app.
- Push FCM/Expo, sin secretos en el binario.
- La app usa la `anon key`; la autoridad es RLS/RPC.

#### MUST NOT

- No incluir la `service_role` ni lógica administrativa privilegiada en la app.
- No escribir stock/monedero directamente.
- No perder la cola offline al cerrar sesión.

### 4.3 Supabase (SQL, RLS, RPC)

#### MUST

- RLS activado en todas las tablas expuestas.
- Políticas por rol y por recurso; `anon` solo lectura pública.
- RPC `security definer` con `set search_path = public, pg_temp`, `revoke all` y `grant execute` al rol correcto.
- Validar rol dentro de la función aunque la UI ya lo oculte.
- Vistas públicas sin costes/PII; vistas privadas con permisos explícitos.
- Migraciones versionadas y testeadas.

#### MUST NOT

- No usar `security definer` sin validar `auth.uid()` y rol.
- No exponer `movimientos_stock`, `consumos`, `monedero` o `cuotas` a `anon`.
- No confiar en que la app “solo llama a lo que debe”.

### 4.4 Edge Functions

#### MUST

- Solo para lo que no se pueda hacer en SQL/RLS: correo, push, webhooks, firmas, integraciones.
- Validar JWT/origen y rol.
- Secretos en el panel, nunca en el repo.
- Validar destinos remotos (SSRF), tamaño y tiempo.

### 4.5 UX and Feedback

#### MUST

- Toda operación que pueda tardar más de ~300 ms muestra estado de carga con texto.
- Bloquear doble disparo mientras la operación está en curso.
- Al terminar o fallar, quitar el estado (`finally`) y mostrar el error.
- Estados accesibles: `aria-busy`, `role="status"`, `aria-live="polite"`.
- Tokens de diseño; no colores hex sueltos.
- Revisar cada pantalla nueva a ≤ 640 px y con teclado.
- La barra debe funcionar con una mano y en modo oscuro.

### 4.6 Migrations

#### MUST

- Migración nueva numerada en `supabase/migrations/` (`YYYYMMDDHHMM_descripcion.sql`).
- Idempotente cuando sea posible (`if not exists`, `on conflict`).
- RLS y permisos en la misma migración que la tabla.
- Seed separado (`supabase/seed.sql`), con datos ficticios.
- Documentar en `docs/CHANGELOG.md` y `docs/SUPABASE.md`.
- Copia de seguridad antes de aplicar en producción.

#### MUST NOT

- No editar una migración ya aplicada en producción: crear otra.
- No aplicar cambios de esquema a mano sin migración.
- No commitear dumps ni datos reales en el seed.

---

## 5. Complexity Limits

Límites operativos. Superarlos obliga a justificar o refactorizar.

### Files

- preferible: `< 500` líneas
- revisión seria: `> 800`
- refactor obligatorio: `> 1200`

### Functions / Methods

- preferible: `< 40` líneas
- revisión seria: `> 60`
- refactor obligatorio: `> 90`

### React Components

- preferible: `< 300` líneas
- revisión seria: `> 500`
- refactor obligatorio: `> 800`

### SQL Functions

- preferible: `< 80` líneas
- revisión seria: `> 120`
- refactor obligatorio: `> 180`

### Control Flow

- máximo recomendado: 3 niveles de anidación
- si una función necesita varios `if/else` profundos, dividir

**Excepción:** el prototipo está congelado y no se refactoriza para cumplir estos límites; se sustituye por la app real.

---

## 6. Duplication Policy

### MUST

- Si una lógica aparece 3 veces, la extracción es obligatoria salvo justificación fuerte.
- Precios, descuentos, reparto de botella, validación y permisos se centralizan en `packages/core` o SQL.
- Si una regla de permisos aparece en más de un punto, evaluar centralización inmediata.

### MUST NOT

- No duplicar reglas críticas entre web y app.
- No copiar y pegar validaciones de payload o autorización.
- No duplicar la lógica de cobro en el cliente y en SQL.

### SHOULD

- Aceptar duplicación pequeña y local solo si la abstracción sería peor.

---

## 7. Refactor Triggers

Antes de seguir añadiendo lógica, debe refactorizarse si ocurre cualquiera de estas señales:

- archivo `> 1200` líneas
- componente con demasiados `useState`/`useEffect`
- RPC con demasiada lógica o varios dominios
- reglas de precio/stock duplicadas
- tabla o vista sin RLS clara
- errores silenciosos en flujos de barra/caja
- UI/permiso/validación repetida entre web y app
- uso creciente de `any` o JSON libre en zonas estables

Regla: no apilar una feature nueva sobre deuda estructural obvia si la deuda bloquea la legibilidad del cambio.

---

## 8. Review Blockers

Un PR o cambio debe bloquearse si contiene cualquiera de estos:

- tabla/vista nueva sin RLS o con RLS incompleta
- `service_role` en frontend, app, repo o logs
- permisos basados en flags del cliente
- datos reales de socios/económicos en repo, seed, test o captura
- coste/margen/saldo/PII en una vista pública
- `catch {}` o errores tragados en flujos críticos
- uso nuevo de `any` por comodidad
- feature nueva en archivo monstruo sin extracción
- lógica crítica duplicada entre web, app y SQL
- validación insuficiente de payloads, cantidades o importes
- migración sin probar o editada tras aplicarse
- secretos o `.env` en el commit
- edición manual de `demo.html` o de la rama `prototipo`

---

## 9. Definition of Done

Un cambio solo está terminado si:

- funciona
- respeta permisos y RLS
- valida entradas
- maneja errores de forma útil
- no empeora la arquitectura
- deja la lógica localizable
- compila o pasa la verificación equivalente
- incluye pruebas o validación manual proporcional al riesgo
- actualiza documentación/changelog si aplica

Si falta una de estas condiciones, el cambio no está terminado.

---

## 10. Minimum Verification

### RLS / Supabase

Probar, según riesgo:

- `anon`: solo tablas públicas; no perfiles, consumos, monedero, cuotas, stock interno.
- `socio`: solo su perfil, sus consumos, su monedero, su cuota; no los de otro.
- `barra`: cobrar, stock, turno; no cambiar roles ni cuotas.
- `junta`: gestión; sin saltarse auditoría.
- RPC: flujo feliz, permiso denegado, payload inválido, recurso inexistente, saldo insuficiente, stock insuficiente.
- Consumo de grifo: precio correcto, descuento/recargo, litros descontados.
- Botella compartida: una unidad menos, N filas, reparto correcto, idempotencia.
- Voto/turno: único por socio, no se puede votar cerrado ni ocupar turno ajeno.

### Frontend / PWA

- rol sin permisos
- estado vacío
- error de red
- carga correcta
- flujo principal completo
- feedback de carga y doble submit
- vista móvil ≤ 640 px
- instalación PWA y funcionamiento offline del shell
- accesibilidad básica (teclado, foco, contraste, `aria`)

### Android

- login/sesión persistente
- offline: cobrar sin red y sincronizar
- QR de carné/barril
- push
- modo invitado/socio
- cierre de turno

### Comandos mínimos actuales

| Módulo | Comando |
|---|---|
| Prototipo | `node --check prototipo/assets/app.js` |
| Demo | `node scripts/build-demo.js` y comprobar que `demo.html` cambia solo si tocaba |
| Iconos | `python scripts/generar-iconos.py` (solo si cambian) |
| Web local | `python -m http.server 8765 --directory prototipo` |
| SQL | `supabase db lint` / `supabase test db` (cuando exista CLI) |

### Comandos objetivo (cuando exista el monorepo)

| Módulo | Comando |
|---|---|
| Web | `npm run lint && npm run typecheck && npm test && npm run build` |
| App | `npm run typecheck && npm test` + build Gradle/EAS |
| Core | `npm test` |
| SQL | `supabase db lint && supabase test db` |
| Demo | `node scripts/build-demo.js && git diff --exit-code demo.html` |

---

## 11. Decision Rules for Agents

### MUST

- Leer el código y `AGENTS.md` antes de decidir estructura.
- Preferir patrones ya existentes del repo.
- Mantener cambios acotados al dominio tocado.
- Refactorizar antes de añadir complejidad si el archivo ya está pasado.
- Tratar el prototipo como referencia, no como producción.
- Pedir confirmación antes de operaciones destructivas o de tocar producción.

### MUST NOT

- No optimizar por velocidad sacrificando permisos o claridad.
- No “arreglar” con parches front-only problemas de RLS o backend.
- No esconder deuda con helpers sueltos dentro de archivos gigantes.
- No consultar producción ni volcar datos reales sin autorización explícita.
- No commitear secretos, `.env`, dumps ni datos de socios.
- No forzar el historial de ramas compartidas.

### SHOULD

- Si la deuda es estructural, proponer partición por fases.
- Si el cambio toca seguridad y arquitectura, resolver primero seguridad.
- Dejar el repo mejor o, al menos, no peor.

---

## 12. Documentation, Git and Deploy

### MUST

- Cambio relevante → actualizar `AGENTS.md`, `docs/ARCHITECTURE.md` o `docs/SUPABASE.md` y añadir una línea a `docs/CHANGELOG.md`.
- Variables nuevas → `.env.example` con valor vacío o de ejemplo.
- Trabajar en rama `feat/...` o `fix/...` desde `dev`; PR a `dev`.
- `dev` → `main` solo tras verificar.
- `prototipo` se regenera desde `main` para Pages; no se edita a mano.
- Desplegar primero a preview/DEV, verificar y después a producción.
- En app: interno → cerrado → producción en Play.
- Migraciones: backup antes, aplicar antes del código que las necesita, verificar.

### MUST NOT

- No commitear `.env`, claves, certificados ni dumps.
- No commitear artefactos locales (`node_modules`, `dist` no versionado, capturas con datos).
- No imprimir ni copiar a logs los `.env` reales.
- No forzar el historial de `main`, `dev` ni `prototipo`.
- No publicar datos reales en GitHub Pages.

### Ramas

| Rama | Uso |
|---|---|
| `main` | Estable, release |
| `dev` | Integración y trabajo |
| `prototipo` | Copia estática publicada en Pages; generada |

### Hosting

- **Producción recomendada:** Cloudflare Pages con repo privado + Supabase.
- **GitHub Pages:** solo web pública/demo, repo público sin datos internos.
- **App:** Google Play (25 USD) + builds locales/EAS free.
- **Supabase:** un proyecto DEV y otro PROD (free permite 2); región UE.

---

## 13. Checklist Before Merge

- [ ] RLS y permisos correctos (anon/socio/barra/junta)
- [ ] Sin `service_role` en cliente
- [ ] Sin datos reales ni secretos
- [ ] Validación de entrada suficiente
- [ ] Sin `catch {}` ni errores tragados
- [ ] Sin `any` innecesario
- [ ] Sin duplicación crítica nueva
- [ ] Tamaño y complejidad dentro de límites o refactor
- [ ] Migración probada y no editada tras aplicar
- [ ] Build/verificación completada
- [ ] Flujo afectado probado
- [ ] Feedback de carga y errores visible
- [ ] Vista móvil revisada
- [ ] `AGENTS.md`/docs/changelog actualizados
- [ ] Sin artefactos locales ni secretos en el commit

---

## 14. Short Version

Si hay duda:

- permisos en RLS/SQL, no en el cliente
- costes y datos personales fuera de vistas públicas
- contratos explícitos y `numeric` para dinero
- nada de errores silenciosos
- nada de archivos monstruo creciendo
- nada de lógica crítica duplicada
- nada de `service_role` fuera del servidor
- el usuario siempre sabe si algo está cargando
- docs y changelog al día
- el prototipo es demo, no producción

---

## 15. Controles de seguridad verificables

- La sesión de Supabase es la autoridad. El frontend comprueba `getUser()` para operaciones críticas, trata 401 como sesión caducada y distingue fallo de carga de colección vacía. Cerrar sesión no borra la cola offline pendiente.
- El cambio obligatorio de contraseña bloquea en servidor las operaciones protegidas. La invitación se consume y crea el perfil en una transacción; no se guardan invitaciones en claro.
- Los enlaces firmados de Storage y los tokens de exportación vuelven a comprobar usuario activo, revocación, recurso y rol actual. Un token firmado no concede permisos permanentes.
- Los fetch remotos de Edge Functions impiden SSRF: destinos públicos, IP fijada, TLS/SNI, límite de redirecciones, tiempo y bytes. No desactivar TLS para “arreglar” certificados.
- Validar `Origin`/`Referer` en mutaciones web y webhooks. `postMessage` exige origen y ventana emisora conocidos. CSP y CORS no sustituyen autorización.
- Subidas: límite antes y durante la lectura, extensión/MIME, ruta confinada y rechazo de contenido activo.
- Los flags de demo/feature (`DEMO_MODE`, módulos ocultos) también bloquean operaciones en servidor.
- Los logs contienen identificadores de operación y errores útiles, nunca cookies, contraseñas, invitaciones, tokens ni datos económicos.
- RLS probado con `anon`, `socio`, `barra` y `junta`; una política ausente es un blocker.

---

## 16. Dependencias, CI y Deuda

- Instalar JS con `npm ci`; lockfile versionado. No usar paquetes globales como evidencia del entorno.
- Fijar acciones de GitHub por SHA y permisos mínimos.
- Mantener separados los checks de web, app, core y SQL.
- Ejecutar auditoría de dependencias; no introducir vulnerabilidades críticas/altas sin parche o justificación.
- Un parche local de dependencia exige fuente, hashes y regresión del fallo.
- La deuda conocida no autoriza deuda nueva.
- Las pruebas cubren comportamiento y fallos relevantes; no tests que repitan la implementación.
- No commitear `node_modules`, `dist` generado, `.expo`, cachés ni capturas.

---

## 17. Delivery, Data and Recovery

1. Identificar commit, entorno y alcance; verificar preview/DEV antes de producción.
2. Mantener entornos separados (Supabase DEV/PROD, Play interno/cerrado/producción).
3. Antes de migrar o promover: copia de la base de datos y configuración; revisar migraciones aditivas.
4. Aplicar migraciones antes de arrancar código que exige el nuevo esquema.
5. Verificar HTTPS, auth, RLS, flujos afectados y datos previos/posteriores sin crear registros de prueba en producción.
6. Actualizar `AGENTS.md`, README, guías y changelog. El informe distingue implementado, verificado y riesgo residual.
7. Supabase free se pausa tras una semana sin actividad y no tiene backups automáticos: mantener backup diario cifrado en repo privado y probar la restauración.
