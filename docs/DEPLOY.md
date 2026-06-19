# CONPEHT Go — Guía de despliegue y pruebas

Esta guía cubre, en orden: probar en celular (Expo Go), conectar Supabase real,
generar la APK, y correr el load test profesional.

---

## 1. Probar YA en un celular (Expo Go) — 5 min, sin cuenta

La forma más rápida de mostrar la app funcionando. **Funciona 100% offline** con el
programa precargado, así que no necesita Supabase para esta prueba.

```bash
cd conpeht-go
npm install
npx expo start
```

1. En el celular instala **Expo Go** (Play Store / App Store).
2. Escanea el QR que aparece en la terminal.
3. La app abre con onboarding → programa → sedes → chat → perfil.
4. En **Sedes**, acepta el permiso de ubicación para ver la distancia real a cada sede.

> Mismo WiFi en PC y celular. Si la red bloquea conexiones, usa `npx expo start --tunnel`.

---

## 2. Conectar Supabase real (sincronización en la nube)

La app es **offline-first**: sin Supabase usa el seed local. Al configurar Supabase,
sincroniza al abrir y en cada *pull-to-refresh*.

### 2.1 Crear proyecto y tablas
1. Crea un proyecto en https://supabase.com (free tier).
2. En **SQL Editor**, ejecuta en orden:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`

### 2.2 Configurar variables
Copia `.env.example` a `.env` y completa:
```
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...        # Settings > API > anon public
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...            # Settings > API > service_role (solo local)
```

### 2.3 Cargar el contenido del congreso
```bash
npm run db:seed
```
Sube las 3 sedes, 37 actividades, 3 traslados y 20 FAQ a Supabase, preservando
relaciones (remapea los IDs de sede a los UUID que genera Postgres).

Reinicia la app: en el arranque verás la sincronización y el *pull-to-refresh* en
Home traerá cualquier cambio que hagan los organizadores.

---

## 3. Generar la APK (para repartir e instalar sin tienda)

> **Requiere una cuenta Expo (gratis) en https://expo.dev** — el build corre en su
> nube, no necesitas Android Studio. El proyecto ya trae `eas.json` con el perfil
> `preview` que produce un `.apk` instalable.

```bash
npm install -g eas-cli      # una sola vez
eas login                   # tu cuenta de Expo (paso interactivo, hazlo tú)
eas build:configure         # crea el projectId (una sola vez)
npm run build:apk           # = eas build -p android --profile preview
```

Al terminar, EAS entrega un **link de descarga del .apk**. Pásalo al equipo,
lo instalan (activando "orígenes desconocidos") y listo.

> Si configuraste Supabase, agrega las dos `EXPO_PUBLIC_*` en el bloque
> `build.preview.env` de `eas.json` antes de buildear para que la APK sincronice.

**Alternativa local** (requiere Android SDK + Java instalados):
```bash
npm run build:apk:local
```

---

## 4. Load test profesional (Artillery) contra Supabase

Valida que el backend aguante el pico del congreso (hasta 200 req/s = ceremonia
inaugural). Requiere Supabase configurado (paso 2).

```bash
npm run test:artillery            # corre el escenario
npm run test:artillery:report     # genera report.json + HTML
```

Perfil de carga (en `tests/stress/supabase-load-test.yml`):
- Warm-up 10 req/s · Ramp-up 50 req/s · Stress 100 req/s · Spike 200 req/s
- Umbrales: p95 < 500ms, p99 < 1000ms, error rate < 1%.

> Sin Supabase, usa el benchmark del motor local (no necesita red):
> `npm run test:local` → ya validado: 2.000 usuarios en ~26ms.

---

## Checklist de "listo para entregar"

- [x] TypeScript compila sin errores (`npm run typecheck`)
- [x] Tests unitarios pasan (`npm test` → 26/26)
- [x] Benchmark local pasa (`npm run test:local`)
- [ ] Probado en Expo Go en un celular real
- [ ] Supabase creado + migraciones + `npm run db:seed`
- [ ] Artillery corrido contra Supabase (reporte HTML)
- [ ] APK generada y repartida al equipo
