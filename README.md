# CONPEHT Go 📱

App móvil oficial del **XXXV Congreso Internacional CONPEHT 2026**
(19–23 octubre, Región de Los Lagos, Chile · ~700 asistentes · 3 sedes).

Offline-first (Expo + SQLite) con backend en Supabase. Acceso público al
programa/sedes/info; features personales (agenda, alertas, mapa) con login.

---

## 🚀 Puesta en marcha (nuevo desarrollador)

### Requisitos
- **Node 20.19.4+ o 22.x** (React Native 0.85 lo exige; con 20.19.0 verás warnings `EBADENGINE`).
- **npm 10.9.2** para instalar (ver ⚠️ abajo). Cuenta de [Expo](https://expo.dev) para builds.

### Pasos
```bash
# 1. Instalar dependencias  (usa npm 10.9.2; ver nota ⚠️)
npx npm@10.9.2 install

# 2. Variables de entorno: copia el ejemplo y pon las claves reales
cp .env.example .env          # pide las keys al equipo (Supabase dashboard)

# 3. (Solo primera vez) Crear el schema en Supabase
#    SQL Editor → corre en ORDEN: 001, 002, 003, 004 de supabase/migrations/
#    Luego carga el contenido:
npm run db:seed

# 4. Correr en desarrollo
npx expo start
```

> ⚠️ **npm 10, no 11.** EAS Build usa `npm ci --include=dev` con npm 10.x. Un
> `package-lock.json` generado con npm 11 **rompe el build** ("Missing X from
> lock file"). Si agregas/quitas dependencias, regenera el lock con
> `npx npm@10.9.2 install` antes de commitear. (`.nvmrc` fija Node 22.)

> ⚠️ **Login = build nativo.** El login usa `AsyncStorage` (módulo nativo), así
> que **no funciona en Expo Go** ni con recarga JS: necesita un build de
> desarrollo o el APK. Lo público (programa, sedes, chatbot) sí corre en Expo Go.

---

## 📦 Comandos

| Comando | Qué hace |
|---|---|
| `npx expo start` | Servidor de desarrollo |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Tests unitarios (Jest) |
| `npm run db:seed` | Carga el programa a Supabase |
| `npm run build:apk` | Genera el APK (EAS, perfil `preview`) |

---

## 🗂️ Estructura

```
app/              Pantallas (Expo Router): (tabs), onboarding, login
components/        UI por dominio (activities, venues, chat, ui)
lib/              supabase, database (SQLite), notifications, sync, chatbot
stores/           Zustand: auth, agenda, program, notifications
types/            Interfaces TypeScript
supabase/migrations/  Schema SQL + RLS (001→004)
scripts/          seed-supabase, create-admin
docs/             Documentación (empieza por docs/README.md)
```

---

## 📚 Documentación

- **[docs/README.md](./docs/README.md)** — hub central (links, arquitectura, acceso)
- **[docs/HANDOFF.md](./docs/HANDOFF.md)** — 👈 **estado actual y qué falta** (léelo si vas a continuar)
- **[docs/ARQUITECTURA.md](./docs/ARQUITECTURA.md)** — modelo de datos, RLS, decisiones
- **[docs/DEPLOY.md](./docs/DEPLOY.md)** — despliegue paso a paso

---

## 🧱 Stack

Expo SDK 56 · React Native 0.85 · TypeScript · Expo Router · Zustand ·
Supabase (PostgreSQL + Auth + RLS) · expo-sqlite · expo-notifications.

## 🔐 Secretos

Ninguna clave vive en el repo. `.env` está en `.gitignore`. Las claves reales
(Supabase, etc.) se piden al equipo. Ver [docs/HANDOFF.md](./docs/HANDOFF.md).
