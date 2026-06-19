# 🏗️ Arquitectura — CONPEHT Go

Modelo de datos, seguridad y decisiones técnicas. Complementa el [README](./README.md).

## Modelo de acceso (híbrido)

| Capa | Quién | Qué ve |
|---|---|---|
| **Público** (sin login) | Cualquiera | Programa, sedes, traslados, FAQ, POIs, notificaciones |
| **Personal** (login + aprobado) | Registrado y validado por admin | Agenda personal, feedback, rutas asignadas, alertas |
| **Admin** | Rol `organizador` | Gestiona todo + aprueba usuarios + crea rutas |

El gating se hace con **RLS en Postgres** (no en el cliente), así que la seguridad no depende de la app.

## Tablas (Supabase / PostgreSQL)

**Contenido público** (migración 001): `venues`, `activities`, `transports`, `faq`, `points_of_interest`, `notifications`, `event_config`.

**Usuario** (001 + 003): `profiles` (FK a `auth.users`; campos `role`, `approved`, `approved_by`), `user_agenda`, `activity_feedback`.

**Rutas** (004): `routes`, `route_stops` (paradas ordenadas, sede/POI/coords), `route_assignments` (admin asigna ruta → participante).

**Infra**: `sync_log` + triggers `log_sync_change()` para sync delta offline.

## Seguridad (RLS)

- Contenido del congreso → **lectura pública**; escritura solo `organizador`.
- `user_agenda` / `activity_feedback` → solo el dueño **y aprobado** (`can_use_personal()`).
- `routes` predefinidas → públicas; el resto solo admin.
- Helpers `is_organizer(uid)` y `can_use_personal(uid)` son `SECURITY DEFINER` (evitan recursión de RLS al consultar `profiles`).
- Validación de usuarios: nuevo registro → perfil con `approved=false` (trigger `handle_new_user`). El admin lo aprueba: `UPDATE profiles SET approved=true WHERE id=…`.

## Auth

- **Supabase Auth** (email/password). Metadata del signup (`full_name`, `role`, `country`) puebla el perfil automáticamente.
- Primer admin (manual, una vez): `UPDATE profiles SET role='organizador', approved=true WHERE email='…';`

## Alertas locales (sin servidor)

- `lib/notifications.ts` con **expo-notifications**. Recordatorios **on-device**, offline, sin push token ni email.
- Al agendar una actividad (estrella) → se pide permiso y se programa una alerta N min antes (`REMINDER_DEFAULT_MINUTES`, 15). Al quitarla → se cancela.
- Identificador determinista `reminder-<activityId>` para programar/cancelar sin mapas de estado.

## Offline-first

- `expo-sqlite` cachea el programa completo; el 90% de las consultas se resuelven en el dispositivo.
- `lib/sync.ts` hace pull de Supabase → upsert en SQLite. La app corre 100% sin backend (seed local).

## Pendiente (necesita que actives Google)

- **Mapa embebido** (`react-native-maps` + API key GCP restringida a `cl.conpeht.go`) — requiere el APK nativo.
- **Chat IA con contexto** (Gemini 2.0 Flash vía Edge Function) — fallback al FAQ local.

_Última actualización: 2026-06-19._
