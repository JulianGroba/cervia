# Changelog

### [2026-12]

- **2026-12-27** · Aclarado alcance de la rama simple: las catas como eventos irán aparte, como turnos o stock; el botón «Cata» de la barra queda como consumición de mostrador de la demo.
- **2026-12-27** · Rama `feat/app-simple` v2: saldo por socio y «Mi cuenta» para verlo y aceptar consumos; lo anotado por quien abre queda pendiente hasta que el socio lo acepta y entonces se descuenta del saldo; precios configurables de caña/pinta de los 4 grifos y precio a mano para botella/cata; precios por defecto editables; persistencia de sesión, saldos y precios en `cervia.barra.v2`; capturas nuevas y `SIMPLE.md` actualizado.
- **2026-12-27** · Rama `feat/app-simple`: app Expo reducida a la barra (abrir → anotar consumos por socio → cobrar), con −50 % para quien abre, cuenta por socio, cobro, deshacer, cierre y resumen. Sin login ni Supabase; persistencia local con AsyncStorage; versión web de la app para enseñarla, capturas y `SIMPLE.md`. `main` intacta en `551863c`.

### [2026-11]

- **2026-11-29** · LICENSE MIT, GIF de portada con las capturas de la web, badges/stack en el README y descripción/topics del repositorio.
- **2026-11-29** · Imagen de tarjeta social 1280×640 (`propuesta/social-preview.png`) y script de regeneración.
- **2026-11-29** · Pantallas web de catas, turnos y stock con datos de demo, navegación y acciones locales; capa `apps/web/src/lib/data.ts` lista para Supabase.
- **2026-11-29** · Esqueleto del monorepo: `apps/web` (Next.js 16 + React 19), `apps/app` (Expo 58 + React Native), `packages/core` (tipos, dinero, reparto, Zod, Vitest) y `packages/ui` (tokens). Login Supabase en web/app.
- **2026-11-29** · Verificado: `npm run typecheck`, `npm run lint`, `npm test` (8 tests), `npm run web:build` y `npx expo export --platform android`.
- **2026-11-29** · Supabase validado localmente con PostgreSQL 16: migración, seed, RLS de anon/socio/barra/junta, RPC de consumo, botella compartida, stock, votos, turnos, catas y privacidad de costes (`scripts/test-supabase.ps1`).
- **2026-11-29** · Estándar de ingeniería adaptado (`ENGINEERING_STANDARD.md`), `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/SUPABASE.md` y `.env.example`.
- **2026-11-29** · Repositorio `JulianGroba/cervia` creado con ramas `main`, `dev` y `prototipo`.
- **2026-11-29** · GitHub Pages publicado desde `prototipo`: web, área de socios, app Android y demo.
- **2026-11-29** · `demo.html` autocontenido, con pestañas, vista móvil y enlaces internos.
- **2026-11-29** · Esquema Supabase commiteado; pendiente de probar contra un proyecto Supabase real.
- **2026-11-22** · Prototipo funcional: web pública, área de socios, barra, stock, turnos, votaciones, app Android y PWA.
- **2026-11-22** · Propuesta completa (`PROPUESTA.md`) y capturas de arquitectura, stock, barra y turnos.
