# CERVIA · Propuesta de web y app Android

**Asociación Cervexeira Viguesa · Rúa Heraclio Botana, 6 · 36201 Vigo**
Versión 1.2 · 22 de noviembre de 2026

---

## 1. En una página

CERVIA no es una fábrica de cerveza. Es un **local de cata con barra**: un sitio para probar cervezas distintas, compartirlas y aprender. Eso cambia el sistema que hace falta, y para bien: no hay que gestionar elaboración, sino **catálogo, stock, grifos, consumos y socios**.

La propuesta cubre cuatro piezas que funcionan como una sola:

1. **Web pública** para visitantes: quiénes sois, catas, el local, votaciones y cómo asociarse.
2. **Área de socios**: inscripciones, monedero, botellas compartidas, documentos, **votaciones para elegir qué cervezas traer** y **calendario de turnos de barra**.
3. **Gestión de barra**: catálogo de cervezas (botellas, latas y barriles), stock con unidades y PVP, 4 grifos con precio propio, invitados con recargo y descuento automático para quien abre el turno.
4. **App Android** con modo barra: QR del socio, cobro offline, precios por grifo y avisos.

La base técnica es **una**: React/Next.js en web y **Expo/React Native** en Android, compartiendo API, tipos y reglas de negocio. La web funciona además como **PWA** instalable. **Todo es open source y se autohospeda en un servidor pequeño: cero licencias y cero cuotas de SaaS.**

**El principio de diseño es no complicar.** Hoy la barra funciona con una libreta; la app tiene que ser igual de rápida o más, y además no perder páginas: cargar una cerveza son tres datos, vender son dos toques y el stock se descuenta solo. Es una app **de socios y para la barra**, no un ERP: solo lo justo para que cualquiera pueda abrir, servir y cerrar sin preguntar.

| Dato | Referencia |
|---|---|
| Cuota de alta | **40 € una vez** (carné incluido) |
| Invitados | **+0,50 € por consumición** |
| Quien abre el turno | **−50 % automático** en su consumición |
| Turnos | **Jueves: Mauri** · viernes y sábados: libre |
| Precios de grifo | Distintos por cerveza y formato (cata / caña / pinta) |
| Botellas | Precio propio y **división entre varios socios** |
| Plazo orientativo | 4–5 meses por fases |
| Coste de software | **0 € de licencias** (todo open source) |
| Coste real | **0–6 €/mes de servidor** + 25 USD únicos de Play |

> Todo el prototipo usa datos ficticios. El local real es **Rúa Heraclio Botana, 6 (Beiramar), centro de Vigo**; el enlace de Google Maps está integrado en la web.

---

## 2. Lo que he entendido

- CERVIA **no elabora**: se cata, se comparte y se disfruta cerveza diferente.
- **No hay visitas**: es un local para socios, no un espacio abierto al público.
- Cuota de alta: **40 €**.
- El stock es de **cervezas**: latas y botellas que se venden, más **barriles para los 4 grifos**.
- La carga de stock debe ser **muy sencilla**: unidades, PVP y listo.
- Debe verse automáticamente **cuántas cervezas hay disponibles**, filtrar por tipo y permitir **descripción y foto opcionales**.
- Cada **grifo tiene su precio**, y puede cambiar por formato (caña, pinta, cata).
- Las **botellas tienen precio propio** y se pueden **dividir entre varios socios** (16 € entre 5 = 3,20 € cada uno).
- **Quien abre el bar** tiene un **descuento automático**.
- **Los no socios** tienen un **recargo automático de 0,50 € por consumición**.
- Los socios deben poder **votar qué cervezas se traen**.
- Tiene que haber un **calendario de turnos**: los **jueves abre siempre Mauri**; **viernes y sábados se apunta quien quiera**.
- Hoy se trabaja con una **libreta**; la app no puede ser más lenta ni más complicada que el papel.
- Todo debe funcionar bien en móvil, con **app Android** desde el inicio.

**Por confirmar:** si además de la cuota de alta hay cuota anual; el porcentaje exacto del descuento de barra (he puesto 50 % como valor de partida); si el recargo de invitado se aplica también a cada parte de una botella compartida (el prototipo dice que sí); si son una o dos personas por turno; cuántas semanas de calendario se abren de golpe; y qué pasa los festivos.

---

## 3. Producto: móvil primero y Android desde el diseño

### 3.1 Por qué móvil primero

- El socio consulta la cata y vota **desde el móvil**, muchas veces de pie.
- En la barra se cobra **con una mano**, con poca luz y ruido.
- La junta revisa stock y avisos **entre otras tareas**.

Decisiones ya aplicadas en el prototipo:

- Navegación inferior tipo app, tablas convertidas en tarjetas.
- Botones de 44 px mínimo y formularios de una columna.
- Modo oscuro para la barra y contraste alto.
- Carga rápida y bajo consumo de datos.

### 3.2 Web, PWA y app nativa

| | Web responsive | PWA | App Android (Expo) |
|---|---|---|---|
| Visitantes y SEO | ✅ Imprescindible | ✅ | ❌ No sustituye a la web |
| Instalación | No | Añadir a inicio | Google Play |
| QR / cámara | Limitado | ✅ | ✅ Nativo |
| Push | ❌ | Parcial | ✅ Fiable |
| Offline real | ❌ | Cache del shell | ✅ Cola local + sync |
| Biometría | ❌ | ❌ | ✅ |

**Estrategia:** web + área de socios + PWA en las fases 1–3; app Android en la fase 4. La app no replica la web: se centra en **barra, QR, offline y avisos**.

### 3.3 PWA o app Android: qué tendría cada una

Sí, la propuesta es viable en Android y como PWA. No son excluyentes: las dos hablan con la misma API y la misma base de datos.

| | PWA | App Android |
|---|---|---|
| Cómo se abre | Chrome → “Añadir a inicio” | Google Play o APK |
| Instalación | Instantánea | Descarga e instala |
| Actualizaciones | Inmediatas, sin tienda | Play Store o EAS Update |
| Offline | Shell cacheado + IndexedDB (hay que implementar la cola) | SQLite + cola, más robusto |
| QR | Cámara del navegador; funciona | Cámara nativa, más rápida |
| Push | Android Chrome sí; iOS limitado | FCM, fiable |
| Biometría | PIN / WebAuthn | Huella |
| Coste de publicación | **0 €** | **25 USD una vez** |
| Presencia | No aparece en Play | Sí |
| Mantenimiento | Un cliente | Dos clientes, misma API |
| iOS | Sí, con límites | No (habría que añadir) |

**Qué tendría la PWA**
- Login, resumen, catas, turnos, votaciones, monedero, documentos y stock.
- Barra completa: socio/invitado, precios por grifo, botellas compartidas.
- Instalación en la pantalla de inicio y funcionamiento sin conexión del *shell*.
- QR con la cámara y push en Android (iOS con limitaciones).
- **0 € de publicación** y actualizaciones inmediatas.

**Qué tendría la app Android**
- Todo lo anterior, más:
- **SQLite** y cola de sincronización: cobrar sin cobertura de forma fiable.
- **QR nativo** y biometría.
- **Push** fiable y presencia en Play.
- Actualizaciones OTA con EAS o APK.
- **25 USD** de alta y algo más de mantenimiento (dos clientes).

**Recomendación**
1. **Empezar con la PWA** (fases 1–3). Cuesta 0 € extra, se instala desde Chrome y sirve para validar con los socios.
2. **Añadir la app Android** cuando la barra necesite offline serio, QR rápido o presencia en Play (fase 4).
3. Si la barra tiene buen WiFi y se usa una tablet compartida, la PWA puede ser suficiente y os ahorráis la app.
4. La app **no sustituye a la web pública**: la web sigue siendo la puerta de entrada y el SEO.

> El prototipo ya incluye `manifest.webmanifest` y `service-worker`: se puede instalar como PWA. Para producción falta la cola offline con IndexedDB; el *shell* ya se cachea.

---

## 4. Alcance funcional

### 4.1 Web pública

- Inicio con próxima cata, cifras y llamada a asociarse.
- Quiénes somos y qué hace la asociación (catar, descubrir, compartir).
- Calendario de catas con plazas y precio de socio.
- **Votación destacada**: la próxima cerveza del grifo, con resultados en directo para socios.
- **El local**: 4 grifos rotativos, nevera de botellas, dirección y horario de socios. **Sin visitas**: es un espacio de socios.
- Noticias y cuaderno del local.
- **Hazte socio**: formulario y **cuota de alta de 40 €**.
- Contacto con mapa de **Rúa Heraclio Botana, 6**.
- Páginas legales y datos estructurados para Google.

### 4.2 Área de socios

- Acceso con correo y contraseña, recuperación y 2FA opcional para la junta.
- Resumen: próxima cata, votación abierta, saldo, consumo del mes y avisos.
- **Catas**: inscripción, cancelación, lista de espera, ficha y notas personales.
- **Turnos de barra**: calendario de jueves, viernes y sábados. **Los jueves abre Mauri**; el resto se apunta quien quiera, una persona por noche. Se puede cancelar y avisar.
- **Votaciones**: elegir la próxima cerveza del grifo, el estilo de la próxima cata o compras. Un voto por socio, modificable hasta el cierre.
- **Mi carné digital** con QR para la barra.
- **Monedero**: saldo, recargas, movimientos y consumo del mes.
- **Botellas compartidas**: ver el precio, dividir entre socios y pagar cada uno su parte.
- **Documentos**: actas, estatutos, guías de cata, protocolo de grifos y proveedores.
- Directorio de socios con la información mínima que decida la junta.
- Avisos por correo y push.

![Calendario de turnos de barra](propuesta/turnos.png)

### 4.3 Gestión de barra e inventario

- **Catálogo de cervezas** con nombre, tipo, fábrica, formato, descripción y foto opcional.
- **Stock unificado**: botellas, latas y barriles, con unidades, mínimo, PVP y coste.
- **Carga rápida**: elegir cerveza y formato, indicar unidades y PVP; un botón.
- **Filtros por tipo de cerveza**, formato y búsqueda por nombre o fábrica.
- **Contadores automáticos**: referencias distintas, unidades disponibles, barriles y valor del stock.
- **Alertas**: bajo mínimo, agotada, barril vacío, CO₂ bajo.
- **4 grifos** con barril conectado, litros restantes, temperatura y **precio por formato**.
- **Cambio de precios** por grifo sin alterar el historial.
- **Consumos**: socio o invitado, formato, pago, descuento y recargo automáticos.
- **Botella compartida**: dividir el precio entre 2–10 personas, con una sola unidad descontada del stock.
- **Invitados**: +0,50 € por consumición, pago en efectivo; sin acceso al monedero.
- **Descuento de barra**: automático para quien abre el turno.
- **Descuento de stock inmediato**: al vender una botella o servir un grifo, las unidades o los litros bajan al instante.
- **Cierre de caja** por turno o evento, con diferencia entre esperado y contado.
- **Informes**: consumo por socio, por cerveza y por mesa; merma; ingresos por recargo; stock valorado.
- **Proveedores** y albaranes de entrada.

![Stock de cervezas: unidades, precio, filtros y descuento rápido](propuesta/stock.png)

### 4.4 Pensado para no complicar

La app no sustituye la libreta por un ERP. La sustituye por algo más rápido:

| Acción | Cómo se hace |
|---|---|
| Cargar stock | Cerveza + formato + unidades + PVP → **Cargar** |
| Vender una botella | Elegir botella y socio → **Registrar** |
| Servir un grifo | Elegir grifo y formato → **Registrar** |
| Compartir botella | Marcar socios → el precio se reparte solo |
| Abrir turno | Tocar el día en el calendario |
| Cerrar | Ver el resumen del turno y confirmar |
| Consultar | Filtros por tipo y buscador; los contadores se actualizan solos |

Todo lo demás (auditoría, stock valorado, informes) ocurre por detrás, sin pedir más pasos en la barra.

![Consumos y barra: grifos con precio propio, invitados y descuento de turno](propuesta/barra.png)

### 4.5 App Android

**Modo socio**
- Próxima cata, inscripciones, votaciones y avisos push.
- **Calendario de turnos**: ver los jueves de Mauri y apuntarse a viernes o sábados.
- Carné con QR a pantalla completa.
- Monedero y últimos consumos.
- Botellas compartidas: crear el grupo y repartir.

**Modo barra**
- Abrir turno (queda registrado quién lo abre y su descuento).
- Alternar **Socio / Invitado** con un toque.
- Escanear el QR del carné o buscar por nombre/número.
- Elegir grifo y formato; el precio se actualiza solo.
- Cobrar al monedero o en efectivo; el invitado lleva el recargo automático.
- **Funciona sin conexión** y sincroniza al recuperar cobertura.
- Ver la cola de consumos pendientes y cerrar turno.
- Avisos de stock y caducidad para la junta.

---

## 5. La app Android en detalle

### 5.1 Stack

| Pieza | Elección |
|---|---|
| Framework | **Expo (React Native) + TypeScript** |
| Navegación | Expo Router |
| Datos | TanStack Query + Zustand |
| Offline | SQLite + cola de operaciones |
| QR | expo-camera |
| Seguridad | expo-secure-store + biometría |
| Push | expo-notifications / FCM |
| Builds | Gradle local (AAB) · EAS free opcional |
| Mínimo | Android 8.0 (API 26) |

**Objetivo:** menos de 25 MB y arranque en menos de 2 s en gama media.

### 5.2 Precios, descuentos y recargos en la app

Todo se calcula en el servidor y se cachea para poder cobrar sin red:

- **Tarifa por grifo y formato**. La app descarga al abrir turno el precio vigente de cada grifo: cata, caña y pinta.
- **Recargo de invitado** configurable (0,50 €) por consumición.
- **Descuento de barra** atado al turno abierto y a la persona apuntada en el calendario. Si hay relevo, se cierra un turno y se abre otro.
- El importe se congela en la operación: un cambio de precio posterior no reescribe el historial.
- La app muestra siempre el desglose: precio base, descuento, recargo e importe final.

### 5.3 Offline

- El catálogo (socios, grifos, tarifas) se descarga al abrir turno.
- Cada consumo lleva un **UUID generado en el dispositivo**; el servidor rechaza duplicados con una restricción `UNIQUE`.
- Los consumos son **append-only**: nunca se editan, se compensan.
- Si dos móviles venden a la vez, el stock se recalcula con los movimientos confirmados y el descuadre se revisa al cerrar.
- Las botellas compartidas se guardan como un grupo con idempotencia: o se registran todas las partes, o ninguna.

### 5.4 Publicación en Google Play

- Cuenta de desarrollador: **25 USD, pago único**.
- AAB firmado, `targetSdk` vigente y política de privacidad pública.
- Data Safety y permisos de cámara/notificaciones.
- **Prueba cerrada** con 12 testers durante 14 días si la cuenta es personal.
- Canales interno → cerrado (junta y barra) → producción.
- Alternativa APK directo, no recomendada como vía principal.

### 5.5 Qué no hará la app

- No sustituye a la web pública.
- No edita noticias, estatutos ni páginas.
- No gestiona contabilidad completa: exporta.
- No da de alta socios: se hacen en la web con consentimiento.

---

## 6. Arquitectura y stack

![Arquitectura propuesta](propuesta/arquitectura.png)

Una API y una base de datos. Web y app son clientes; las reglas críticas (stock, precios, monedero, permisos) viven en el servidor y se comparten como paquetes TypeScript. Ese servidor puede ser un VPS de 4–6 €/mes **o una Raspberry Pi en el local**; el código es el mismo.

```
cervia/
├─ apps/
│  ├─ web/          Next.js · web pública + área de socios + API
│  └─ app/          Expo · app Android
├─ packages/
│  ├─ core/         tipos, validación (Zod), reglas de stock, precios y monedero
│  ├─ api-client/   cliente tipado compartido
│  └─ ui/           tokens y componentes base
├─ infra/           migraciones, seeds, backups
└─ docs/            manual de la junta y runbook
```

| Capa | Tecnología | Alternativa |
|---|---|---|
| Web | Next.js (App Router) + React 19 | Astro + islas |
| Estilos | Tailwind + shadcn/ui | CSS Modules |
| API | Route Handlers / tRPC | NestJS |
| Hosting | **VPS con Docker o Raspberry Pi** | Render / Fly.io free |
| Base de datos | **PostgreSQL 16 en el mismo servidor** | Neon free |
| ORM | Drizzle | Prisma |
| Auth | Auth.js | Supabase Auth free |
| Correo | **SMTP actual / Brevo free** | — |
| Ficheros | **Disco del VPS / MinIO** | Cloudflare R2 free |
| Analítica | **Umami autohospedado** | — |
| App | Expo + React Native | Flutter |
| CI/CD | **GitHub Actions + Gradle local** | EAS free |

**Alternativa low-code:** WordPress + plugins gratuitos + una hoja de cálculo para stock. Tiene menos licencias, pero la barra, los precios por grifo y las botellas compartidas quedan mal resueltos. No la recomiendo para este caso.

---

## 7. Datos y reglas

### 7.1 Bloques

| Bloque | Tablas |
|---|---|
| Personas | `socios`, `usuarios`, `roles`, `consentimientos`, `cuotas`, `monedero_movimientos` |
| Catálogo | `cervezas`, `formatos`, `proveedores`, `existencias` (cerveza + formato), `tarifas` |
| Stock | `movimientos_stock` (append-only), `barriles`, `grifos` |
| Barra | `turnos_barra`, `consumos`, `grupos_consumo`, `cierres_caja`, `mermas` |
| Catas | `catas`, `cata_inscripciones`, `cata_notas`, `cata_valoraciones` |
| Votaciones | `votaciones`, `votacion_opciones`, `votos` |
| Contenido | `documentos`, `noticias`, `paginas`, `notificaciones` |
| Control | `auditoria`, `ajustes` |

### 7.2 Stock de cervezas

1. **El stock no se edita a mano.** Se calcula con los movimientos; corregir = movimiento de ajuste con motivo.
2. **Una ficha por cerveza + formato.** La misma cerveza puede existir en botella 33, lata y barril, cada una con sus unidades, mínimo y precio.
3. **PVP para botellas y latas; coste para barriles.** Un barril no se vende por unidad: su precio de venta es la tarifa del grifo.
4. **Carga rápida** con unidades y PVP; si el formato no existe, se crea la ficha.
5. **Descripción y foto opcionales**, visibles en el listado y en la app.
6. **Filtros por tipo** y formato, con contadores de referencias y unidades siempre actualizados.
7. **Mínimos y alertas** por ficha: bajo mínimo, agotada, barril vacío, CO₂ bajo.
8. **Valor del stock** a PVP en botellas/latas y a coste en barriles.

### 7.3 Precios de grifo

1. Cada grifo tiene **tarifa propia por formato** (cata 100 ml, caña 250 ml, pinta 400 ml).
2. Las tarifas se **versionan** con fecha de vigencia; cambiar un precio no reescribe consumos pasados.
3. El consumo guarda **precio base, descuento, recargo e importe final**.
4. La app cachea las tarifas al abrir turno y las refresca al recuperar conexión.
5. Los cambios de tarifa quedan en auditoría y se avisa a la junta.

### 7.4 Invitados

1. **Recargo automático configurable** (0,50 € por consumición).
2. Se aplica **por persona y consumición**, incluida cada parte de una botella compartida.
3. El invitado **no usa monedero**: efectivo o datáfono.
4. En informes, el recargo se separa de las ventas normales.
5. Opcional: QR temporal de invitado para eventos, para no teclear nombres.

### 7.5 Descuento de barra

1. Se activa al **abrir turno** y se ata a la persona apuntada en el calendario para esa noche.
2. Porcentaje configurable (por defecto 50 %); se puede limitar a un número de consumiciones por turno.
3. Solo se aplica a **su propia consumición**, incluida su parte de una botella compartida.
4. Queda registrado como `descuento_pct` con importe base y final, para que tesorería vea el coste real.
5. Si hay relevo, se cierra el turno y se abre otro con el nuevo descuento. Nada de descuentos “a mano”.

### 7.6 Botellas compartidas

1. **Una botella = una unidad de stock menos**, aunque la paguen cinco personas.
2. Se crea un **grupo de consumo** con N partes y un `grupo_id` común.
3. Reparto: `precio ÷ N` redondeado al céntimo; el resto se asigna a una parte y queda registrado.
4. Cada parte genera su movimiento de monedero (o efectivo) y su fila en el historial del socio.
5. El invitado paga su parte + 0,50 €; el descuento de barra se aplica solo a la parte de quien abrió turno.
6. Si una parte falla, no se guarda ninguna: el grupo es transaccional.

### 7.7 Votaciones

1. La junta crea la votación: pregunta, opciones, fecha de cierre y visibilidad.
2. **Un voto por socio**, modificable hasta el cierre.
3. Resultados en directo o al cerrar, según se configure.
4. Se usa para **qué cerveza subir al grifo**, qué estilo catar, compras o fechas.
5. Al cerrar, se avisa a los socios y el resultado queda en el histórico.
6. El voto es un dato personal: acceso restringido y sin publicación de quién votó qué.

### 7.8 Turnos de barra

1. **Jueves**: Mauri, fijo. La app no permite liberarlo; solo la junta puede cambiarlo.
2. **Viernes y sábados**: una plaza por noche; se apunta quien primero pulsa. Se puede cancelar mientras quede tiempo.
3. El turno abierto se vincula a la persona apuntada: al abrir, su descuento se activa solo.
4. Si no se cubre, la app avisa a la junta y a los socios con 48 h de antelación.
5. Recordatorio push la mañana del turno.
6. El calendario se abre por semanas (por ejemplo, las 4 siguientes) y se puede ampliar desde la junta.
7. Historial de quién abrió cada noche, para ver cargas y para repartir mejor.

---

## 8. Diseño y experiencia

![Web pública, área de socios y app Android en móvil](propuesta/vista-movil.png)

El prototipo define el sistema visual: tinta cálida, papel, ámbar y cobre; tipografía editorial para titulares y sans para interfaz.

- **Sistema de diseño** con tokens compartidos entre web y app.
- **Patrones móviles**: navegación inferior, tarjetas en lugar de tablas, acciones al pulgar.
- **Modo barra**: tema oscuro, botones grandes, confirmación clara del importe.
- **Accesibilidad** WCAG 2.2 AA: contraste, foco, etiquetas, teclado.
- **Rendimiento**: LCP < 2,5 s en 4G, imágenes AVIF/WebP.
- **Idiomas**: castellano y gallego; inglés opcional para visitantes.
- **Estados vacíos y errores** escritos en humano.

---

## 9. Seguridad, privacidad y cumplimiento

### 9.1 Técnica

- Contraseñas con **Argon2id**; sesiones web en cookie `HttpOnly`; app con refresh token en `SecureStore`.
- Roles: visitante, socio, barra, junta, administrador; permisos comprobados en servidor.
- **Auditoría** de consumos, ajustes, precios, altas y cambios de rol.
- Límite de intentos, verificación de correo y 2FA para la junta.
- Copias diarias con retención de 30 días y **prueba de restauración** trimestral.
- HTTPS, CSP y secretos fuera del repositorio.

### 9.2 RGPD y LOPDGDD

- Registro de actividades de tratamiento y base jurídica por finalidad.
- Minimización: el directorio de socios muestra lo justo; el historial de consumo solo al socio y a la junta.
- Consentimientos separados (datos, imágenes, comunicaciones).
- Derechos de acceso, rectificación, supresión, portabilidad y oposición.
- Conservación según relación asociativa y plazos legales; consumo agregado después.
- Imágenes de eventos con consentimiento y retirada.
- **Alcohol solo para mayores de 18**: verificación en el alta y en eventos abiertos.

### 9.3 Barra y actividad

- La asociación debe tener **licencia de apertura y actividad** adecuada para barra, seguro de responsabilidad civil y hojas de reclamaciones.
- Control de aforo y consumo responsable; agua y opciones sin alcohol visibles.
- En Play: Data Safety coherente, política pública y vía de eliminación de cuenta.
- Sin publicidad personalizada ni datos de salud.

---

## 10. Plan por fases

| Fase | Contenido | Duración | Entregable |
|---|---|---|---|
| **0 · Descubrimiento** | Entrevistas, alcance cerrado, modelo de datos, prototipo | 1–2 semanas | Documento de alcance + prototipo |
| **1 · Web pública** | Diseño final, contenidos, SEO, legal, mapa y dominio | 2–3 semanas | Web publicada |
| **2 · Socios** | Acceso, roles, catas, turnos de barra, votaciones, documentos, monedero | 3–4 semanas | Área privada en uso |
| **3 · Catálogo y barra** | Cervezas, stock, grifos, tarifas, consumos, botellas compartidas, caja | 3–4 semanas | Barra gestionada desde la web |
| **4 · App Android** | Expo, login, catas, turnos, votos, carné QR, modo barra offline, push | 4–5 semanas | App en prueba cerrada |
| **5 · Salida** | Migración de datos, manuales, formación y Play | 1–2 semanas | App publicada + junta autónoma |

**Total:** 14–20 semanas de calendario si se solapa diseño y desarrollo; **4–5 meses** a ritmo realista.

### Camino corto

**MVP en 6–8 semanas** con web pública + alta de socios + catas + votaciones + consulta de stock. La barra completa y la app llegan después.

---

## 11. Coste real: 0 € de licencias

**El proyecto se plantea con software libre y trabajo voluntario.** No hay cuotas de SaaS, ni plugins de pago, ni licencias. Los únicos desembolsos son los que ya has dicho: **el servidor y la publicación de la app**.

### 11.1 Dinero que sale de la caja

| Concepto | Coste | Detalle |
|---|---|---|
| Servidor | **0–6 €/mes** | VPS pequeño con Docker **o Raspberry Pi en el local**. Ahí corren web, API, PostgreSQL, MinIO y Caddy |
| Hardware Pi (solo si no la tenéis) | **80–120 € una vez** | Pi 4/5, fuente y carcasa; SSD y SAI opcionales |
| Publicación Android | **25 USD una vez** | Google Play Console |
| Dominio | **0 €** | Si ya tenéis `cervia.gal`. Si no, se puede usar un subdominio gratuito |
| Correo | **0 €** | SMTP de la cuenta actual o Brevo free (300/día) |
| Push | **0 €** | FCM |
| Fotos y documentos | **0 €** | Disco del servidor / MinIO |
| Analítica | **0 €** | Umami autohospedado |
| Compilación Android | **0 €** | Gradle en local; EAS solo si se quiere comodidad |
| Licencias | **0 €** | Next.js, PostgreSQL, Expo, Docker: todo open source |

**Total: 0–6 €/mes + 25 USD una vez.** Si la Raspberry Pi ya es vuestra, el servidor baja a **0 €/mes** (solo luz). Sin cuotas por usuario, sin SaaS y sin plugins de pago.

### 11.2 Esfuerzo (voluntariado, sin factura)

| Módulo | Horas |
|---|---:|
| Descubrimiento, UX y sistema de diseño | 30 |
| Web pública y contenidos | 45 |
| Acceso, socios, roles y cuotas | 45 |
| Catas e inscripciones | 30 |
| Turnos de barra y calendario | 15 |
| Votaciones y resultados | 20 |
| Catálogo de cervezas y stock (filtros, carga rápida, fotos) | 45 |
| Consumos y barra (tarifas, invitados, descuento, botellas, caja) | 65 |
| Documentos, noticias y páginas legales | 20 |
| App Android (Expo) | 85 |
| QA, accesibilidad, despliegue y formación | 35 |
| **Total** | **435 h** |

Son horas de trabajo estimadas para planificar, **no un presupuesto**. La idea es repartirlas entre socios con ayuda de IA y documentación. Si se externaliza una parte, sería una decisión aparte de la asociación y no forma parte de este plan.

### 11.3 Mantenimiento sin coste

- Actualizaciones del sistema una vez al mes (30 minutos).
- Copias automáticas a un segundo disco o almacenamiento gratuito.
- Código en GitHub (plan free) y documentación en el repositorio.
- Dos socios con acceso y rotación.
- Sin contratos de mantenimiento ni cuotas.

### 11.4 Si queréis ahorrar incluso el servidor

- Capa gratuita de Oracle Cloud / Fly.io / Render para web y API.
- PostgreSQL en Supabase/Neon free (ojo a límites).
- APK directo para evitar los 25 USD, aunque Play da actualizaciones y confianza.

No lo recomiendo como primera opción, pero existe. El servidor de 4–6 €/mes es lo que da tranquilidad.

### 11.5 Servidor en una Raspberry Pi

Sí, se puede. De hecho encaja con el coste cero: la Pi pasa a ser el servidor.

**Qué correría en la Pi**
- Docker: Next.js (web + API), PostgreSQL, MinIO y Caddy.
- PostgreSQL con los datos en un **SSD USB**, no en la tarjeta SD.
- Caddy con HTTPS y **Cloudflare Tunnel** (gratis) para no abrir puertos en el router.
- `cervia.local` en la red del local para la barra.
- Copia diaria de la base de datos y los ficheros a un segundo disco o a un almacenamiento gratuito.

**Hardware recomendado**
- Raspberry Pi 4 (4 GB) o Pi 5 (8 GB). Para 87 socios y 4 grifos, una Pi 4 sobra.
- SSD USB, fuente de calidad, disipador y **SAI/UPS** pequeño.
- Si ya la tenéis: **0 €/mes** (solo luz, unos 10–20 €/año).
- Si hay que comprarla: 80–120 € una vez + SSD/UPS opcionales. Es hardware, no una cuota mensual.

**Ventajas**
- 0 €/mes, los datos están en el local y el control es total.
- La barra puede seguir funcionando por red local si falla internet (clientes en la misma red).
- Sirve igual para la PWA y para la app Android.

**Riesgos y mitigación**
- **Tarjeta SD**: se degrada. Usar SSD, `log2ram` y copias.
- **Cortes de luz**: SAI y arranque automático; PostgreSQL se recupera con WAL.
- **Internet del local**: Cloudflare Tunnel o IP fija. Si cae, la web pública no se ve, pero la barra puede seguir en local.
- **IP dinámica**: túnel o DDNS (DuckDNS gratis).
- **Seguridad**: solo HTTPS, firewall, SSH con clave, actualizaciones y fail2ban. Nunca exponer PostgreSQL.
- **Si la Pi muere**: imagen/SSD de repuesto y restauración documentada.

**Recomendación**
- **Prioridad coste**: Pi 4/5 + SSD + SAI + Cloudflare Tunnel + copia diaria. **0 €/mes**.
- **Prioridad tranquilidad**: VPS de 4–6 €/mes, sin hardware que mantener.
- **Híbrido**: VPS + Pi como copia local; solo si os gusta trastear.
- Para este tamaño, la Pi es perfectamente viable. Si la barra depende de ella cada fin de semana, yo pondría VPS o, al menos, SAI y copias probadas.

---

## 12. Mantenimiento y evolución

**Mantenimiento: voluntariado.** Una hora al mes para actualizaciones y copias; revisión trimestral de stock y accesos. Sin coste.

**Autonomía:** documentación, dos sesiones de formación y manual de operación.

**Continuidad:** dos socios con acceso al servidor y al repositorio; el código es de la asociación.

Evolución natural:

1. Cobro de cuotas y recargas con **Stripe / Redsys** solo si compensa (tienen comisión por transacción); se puede seguir en efectivo o transferencia.
2. **iOS** con el mismo código de Expo.
3. Catálogo público de las cervezas del mes y “próximamente en grifo”.
4. QR temporal de invitado y entrada para eventos.
5. Integración con fábricas para pedidos y albaranes.
6. Recomendaciones personalizadas a partir de las notas de cata (opt-in).

---

## 13. Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| Los precios cambian a menudo | Tarifas versionadas y precio congelado en cada consumo |
| El reparto de botellas no cuadra | Redondeo al céntimo con resto registrado y grupo transaccional |
| Invitados sin identificar | Recargo automático, pago en efectivo y QR temporal opcional |
| Descuentos “a mano” | Solo desde turno abierto, con porcentaje y auditoría |
| Errores de stock | Ledger append-only, ajustes con motivo y revisión de cierre |
| Turnos sin cubrir | Recordatorio push, aviso a la junta con 48 h y lista de espera |
| La app complica la barra | Flujos de dos toques y prueba con la libreta al lado durante una semana |
| Olvido de la libreta | Migración inicial del stock y formación de una sesión |
| Alcance creciente | Fases cerradas y criterio de “hecho” por módulo |
| Poca adopción en barra | Prueba con dos personas reales antes de publicar |
| Rechazo en Play | Prueba cerrada y Data Safety desde el inicio |
| Depender de una persona | Documentación, repo de la asociación y accesos compartidos |
| Coste inesperado | Solo VPS/Play; todo lo demás open source y autohospedado |
| Pi: tarjeta SD o corte de luz | SSD, SAI, copias diarias y arranque automático |
| Pi: internet del local caído | Red local + app offline; túnel para la web |
| Pi: IP dinámica | Cloudflare Tunnel o DDNS gratuito |
| Licencia de barra | Revisar licencia, seguro y aforo antes de abrir al público |

---

## 14. Lo que necesito de vosotros

1. CIF, estatutos y número real de socios; roles de junta, tesorería y barra.
2. Confirmar si hay **cuota anual** además de la de alta de 40 €.
3. **Turnos**: confirmar que Mauri abre todos los jueves, si son una o dos personas por noche, si hay festivos especiales y cuántas semanas de calendario queréis abrir.
4. Porcentaje del **descuento de barra** y si tiene límite por turno.
5. Si el **recargo de invitado** se aplica a cada parte de una botella compartida.
6. Política de **saldo negativo** del monedero.
7. Listado actual de socios y stock inicial (Excel vale).
8. Fotos, logo y descripciones de las cervezas habituales.
9. **Dominio, correo y servidor**: ¿tenéis `cervia.gal`? ¿Hay Raspberry Pi (modelo y RAM)? ¿Internet y enchufe en el local? ¿IP fija? ¿Quién puede mantener el servidor y las copias?
10. Una persona responsable del proyecto en la asociación.
11. Decisión sobre Google Play: cuenta personal u organización.

---

## 15. Próximos pasos

1. **Ver el prototipo** y anotar qué sobra, qué falta y qué no os representa.
2. **Reunión de 90 minutos** con la junta: validar barra, precios y votaciones.
3. **Cerrar el alcance de la Fase 1** y el plan de trabajo voluntario.
4. **Arrancar** con descubrimiento y diseño; en 6–8 semanas hay web publicada.

---

## Anexo · El prototipo

- `demo.html` — **todo en uno**: web pública + área de socios + app Android, con pestañas y vista móvil. **Se abre con doble clic, sin servidor ni conexión.** Es el archivo para enseñar.
- `prototipo/index.html` — web pública.
- `prototipo/socios.html` — área de socios (datos rellenos).
- `prototipo/app-android.html` — app Android en modo barra, con socio/invitado.
- `prototipo/movil.html` — vista comparada en tres móviles.
- `prototipo/assets/` — estilos, lógica de demo e iconos.
- `prototipo/manifest.webmanifest` + `sw.js` — PWA y offline.

Para probar la PWA de verdad (instalación y service worker), sirve la carpeta `prototipo/`:

```bash
cd prototipo
python -m http.server 8765
```

Abrir `http://localhost:8765` en el móvil o con la vista de dispositivo activada.

> `demo.html` es autocontenido: el CSS, el JS y las tres vistas van dentro. Los iframes se generan en memoria, así que no necesita red. La instalación PWA no se puede probar dentro de la demo; para eso, usa el servidor local.

**Demo en 30 segundos (cargar y descontar):**

1. **Inventario → Carga rápida**: elige una cerveza, 12 unidades y su PVP. Pulsa **Cargar**. Suben las unidades, el valor del stock y queda el movimiento.
2. En la misma fila, pulsa **−1** (o ve a **Barra → Botella**, marca 5 socios y registra). El stock baja al instante y aparece el movimiento con responsable.
3. **Barra → De grifo**: cobra una caña. Se aplica el precio de ese grifo, el descuento o recargo que toque y bajan los litros del barril.
4. **Agenda → Turnos de barra**: apúntate a un viernes o sábado libre; el jueves de Mauri aparece fijo.

**Real en el prototipo:** navegación, inscripciones, calendario de turnos, votación, carga de stock, filtros por tipo, descuento/reposición de unidades, consumos con precios por grifo, recargo de invitado, descuento de barra, botellas compartidas y monedero, PWA.
**Simulado:** datos, login, descargas, correo y persistencia (se reinicia al recargar). La fecha de la demo es el **viernes 4 de diciembre de 2026**.

El prototipo está en HTML/CSS/JS sin frameworks **a propósito**: pesa poco, se abre en cualquier sitio y sirve para validar la experiencia. La implementación real sería React (Next.js) y Expo, como se describe aquí.
