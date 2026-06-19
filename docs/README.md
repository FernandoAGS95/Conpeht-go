# 📱 CONPEHT Go — Centro de documentación

App móvil del **XXXV Congreso Internacional CONPEHT 2026** (19–23 oct, Región de Los Lagos, Chile).
Este archivo es el **índice central**: desde aquí llegas a todo.

> ⚠️ **Secretos:** ninguna clave/contraseña vive en este repo. Las keys reales están en `.env` (gitignored) y en los dashboards. Ver `project_conpeht-secrets` en la memoria del equipo.

---

## 🔗 Links rápidos

| Recurso | Dónde | Para qué |
|---|---|---|
| **Build / APK (EAS)** | https://expo.dev/accounts/fernandoags/projects/conpeht-go/builds | Descargar el `.apk` para instalar/compartir |
| **Backend (Supabase)** | https://supabase.com/dashboard/project/oeahwuqhrolybchjkvqo | DB, tablas, Auth, SQL Editor |
| **Repo local** | `C:\PROJECTOSCLAU\conpeth\conpeht-go` | Código fuente |
| **Google Cloud (Maps)** | https://console.cloud.google.com | API key de Google Maps (pendiente) |

### 📦 APK para compartir
- **Estado:** ⏳ generándose (último build). Cuando termine, la URL de descarga sale en la página de builds de EAS.
- **Cómo instalar:** descargar el `.apk` en el Android → permitir "instalar de orígenes desconocidos" → abrir.
- **Distribución alternativa (AWS S3):** pendiente — subir el `.apk` a un bucket S3 + landing con QR.

---

## 🧭 Qué es la app y cómo funciona

App **offline-first** para asistentes del congreso. Funciona sin conexión (programa precargado en SQLite) y sincroniza con Supabase cuando hay red.

### Acceso por nivel
| | **Sin login** (abierto) | **Con login** (registrado + validado) |
|---|---|---|
| Programa por día | ✅ | ✅ |
| Sedes e info general | ✅ | ✅ |
| Chatbot básico (FAQ) | ✅ | ✅ |
| **Mapa con ubicaciones** | — | ✅ |
| **Horarios personalizados** | — | ✅ |
| **Alertas push + email** | — | ✅ |
| **Chat IA con contexto** | — | ✅ |

---

## 🏗️ Arquitectura

```
┌─────────────────────────────┐
│   App móvil (Expo / RN)      │   ← APK Android (EAS)
│   - Offline-first (SQLite)   │
│   - Expo Router, Zustand     │
└──────────────┬──────────────┘
               │ sync delta
┌──────────────▼──────────────┐
│   Supabase (PostgreSQL)      │   ← Auth, RLS, Realtime
│   - profiles, activities…    │
│   - Edge Functions (IA, mail)│
└──────────────┬──────────────┘
        ┌───────┴────────┐
   Google Maps        Gemini / Resend
   (ubicación)        (IA chat / email)
```

**Stack:** Expo SDK 56 · React Native 0.85 · TypeScript · Expo Router · Zustand · Supabase · expo-sqlite · Google Maps · Gemini 2.0 Flash (free).

---

## 📚 Documentos del proyecto

| Doc | Contenido |
|---|---|
| [DEPLOY.md](./DEPLOY.md) | Guía de despliegue (Supabase, EAS, comandos exactos) |
| [WIREFRAMES.md](./WIREFRAMES.md) | Spec de pantallas para Figma / pitch |
| [ESTADO-PROYECTO.html](./ESTADO-PROYECTO.html) | Estado visual del proyecto (abrir en navegador) |
| [ARQUITECTURA.md](./ARQUITECTURA.md) | Modelo de datos y decisiones técnicas *(en construcción)* |

---

## ▶️ Cómo correr el proyecto

```bash
# 1. Instalar dependencias (usar npm 10.x para que el lock quede compatible con EAS)
npx npm@10.9.2 install

# 2. Correr en desarrollo
npx expo start            # luego: Expo Go (custom SDK 56) o build de desarrollo

# 3. Cargar datos a Supabase
npm run db:seed

# 4. Generar APK
npm run build:apk         # eas build -p android --profile preview
```

> ⚠️ Antes de cada `eas build`: regenerar el lock con `npx npm@10.9.2 install` y commitear. (Detalle en la memoria `conpeht-build-eas`.)

---

## 🗺️ Roadmap

**Fase A — pitch (24–26 jun 2026):** APK funcionando · mapa embebido · backend live.
**Fase B (core, jul–sep):** login híbrido + validación admin · alertas push/email · chat IA con contexto · rutas/POIs gestionables.

_Última actualización: 2026-06-19._
