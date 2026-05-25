# CONPEHT Go

App movil para el XXXV Congreso Internacional CONPEHT 2026.

## Que es

App Expo (React Native) + Supabase para ~700 asistentes de un congreso de turismo/hoteleria en la Region de Los Lagos, Chile (19-23 Oct 2026). Tres sedes en ciudades distintas: Frutillar, Puerto Varas, Puerto Montt.

## Stack

- **App:** Expo SDK 52+, TypeScript, Expo Router v4
- **Estado:** Zustand
- **UI:** React Native Paper + custom components
- **Backend:** Supabase (PostgreSQL + Auth + Realtime + Edge Functions)
- **Offline:** expo-sqlite (programa completo precargado)
- **Chatbot:** FAQ local + Google Gemini 2.0 Flash (free tier, via Edge Function)
- **Mapas:** react-native-maps + expo-location
- **Push:** expo-notifications + FCM

## Estructura

```
app/                    # Expo Router screens
  (tabs)/               # 5 tabs: Home, Programa, Sedes, Chat IA, Perfil
  onboarding.tsx        # Seleccion de perfil (estudiante/docente/directivo)
components/
  activities/           # ActivityCard, DayTabs
  venues/, chat/, ui/   # Componentes por dominio
lib/
  constants.ts          # Colores, config congreso
  supabase.ts           # Cliente Supabase
  database.ts           # SQLite offline (CRUD completo)
  chatbot.ts            # FAQ engine
stores/                 # Zustand: auth, program, agenda, notifications
types/index.ts          # 15 interfaces TypeScript
assets/data/seed.json   # Programa completo: 33 actividades, 3 sedes, 20 FAQ
supabase/migrations/    # Schema SQL + RLS policies
tests/stress/           # Benchmarks y tests de carga
```

## Comandos

```bash
npx expo start                                          # Dev server
npx tsc --noEmit                                        # Type check
node tests/stress/local-benchmark.mjs                   # Benchmark local
node tests/stress/concurrent-api-test.mjs               # Test HTTP Supabase
npx artillery run tests/stress/supabase-load-test.yml   # Load test profesional
```

## Convenciones

- Offline-first: todo query pasa por SQLite local primero
- Auth anonimo para usuarios, email/password solo para organizadores
- Colores por sede: Frutillar=#2563EB, Puerto Varas=#7C3AED, Puerto Montt=#059669
- RLS en todas las tablas de Supabase
- API keys sensibles (Gemini) solo en Edge Functions, nunca en el cliente

## Deadlines

- **24 Jun 2026:** Entrega prototipo funcional
- **26 Jun 2026:** Presentacion pitch
- **Sep 2026:** Entrega version final
