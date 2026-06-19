# 🤝 Handoff — estado del proyecto

Para quien continúe el desarrollo. Última actualización: **2026-06-19**.

## ✅ Qué está hecho y funcional

- **App base offline-first**: 5 tabs (Home, Programa, Sedes, Chat IA, Perfil),
  onboarding por rol, SQLite con seed local, chatbot FAQ por keywords.
- **Backend Supabase LIVE**: schema (migraciones 001–004), RLS, seed cargado
  (3 sedes, 37 actividades, 3 traslados, 20 FAQ), 3 rutas predefinidas.
- **Auth híbrido**: público sin login; features personales con login + validación
  de admin (`approved`). Pantalla de login (`app/login.tsx`).
- **Alertas locales**: recordatorios on-device al agendar actividades
  (`lib/notifications.ts`, sin push remoto ni email).
- **APK**: el pipeline de EAS Build funciona. (Ver build notes abajo.)
- **Cuenta admin** creada (organizador). Credenciales: con el equipo.

## 🚧 Qué falta (pendiente)

| Feature | Estado | Nota |
|---|---|---|
| Mapa embebido (Google Maps) | No iniciado | `react-native-maps` + API key GCP restringida a `cl.conpeht.go`. Requiere build nativo. |
| Chat IA con contexto | No iniciado | Gemini 2.0 Flash (free) vía Edge Function; fallback al FAQ local. |
| Panel admin web | No iniciado | App web aparte para gestionar usuarios/rutas/POIs (Fase B). |
| Asignar rutas a usuarios | Schema listo (`route_assignments`), falta UI |
| Push remoto / email | Descartado por ahora | Solo alertas locales. |

## ⚠️ Issues conocidos

- **`components/ExternalLink.tsx`**: 1 error de TS (preexistente) por `typedRoutes`
  de expo-router. No bloquea el build (Metro usa Babel). Limpiar aparte.
- **Rutas tipadas**: al agregar pantallas nuevas, `typedRoutes` regenera tipos al
  correr Metro; `tsc` puede quejarse hasta entonces (ej. cast `as any` en `/login`).

## 🛠️ Build (EAS) — gotchas resueltos

Stack bleeding-edge (SDK 56 beta). Cuatro cosas que ya están resueltas pero hay que respetar:

1. **Expo Go público (SDK 54) no corre SDK 56** → se usa APK (`npm run build:apk`).
   Para hot-reload con SDK 56: `eas go` o un dev build.
2. **Node**: fijado a `22.13.0` en `eas.json` (perfil `preview`) porque RN 0.85 exige ≥20.19.4.
3. **npm 10.9.2 para el lockfile**: EAS corre `npm ci` con npm 10.x. Regenerar el lock
   con `npx npm@10.9.2 install` tras cambiar dependencias (npm 11 lo rompe).
4. **artillery removido**: arrastraba Playwright y rompía el build. Los scripts
   `test:artillery` usan `npx artillery` bajo demanda.

Cola del plan gratis de EAS puede tardar **horas** (el build real son ~15 min).

## 🔐 Secretos y accesos

NO están en el repo (`.env` gitignored). Para continuar necesitas del equipo:
- `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_ANON_KEY` (cliente, públicas).
- `SUPABASE_SERVICE_ROLE_KEY` (solo para `scripts/`, privada).
- Contraseña DB Postgres (solo conexiones directas).
- Credenciales de la cuenta admin de la app.
- Login de la cuenta Expo/EAS (`@fernandoags`) para builds.

## 📅 Cronograma

- **24 jun 2026**: entrega prototipo · **26 jun**: pitch · **Sep 2026**: versión final.
