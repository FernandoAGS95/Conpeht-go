# CONPEHT Go — Flujo de pantallas (base para Figma / pitch)

> La app **ya implementada** es el prototipo de alta fidelidad. Para el pitch del
> 26-jun conviene: (a) grabar la pantalla del celular con la app corriendo, y/o
> (b) reconstruir estas pantallas en Figma a partir de esta spec. Colores e iconos
> abajo son los reales del código (`lib/constants.ts`).

## Paleta
- Primary `#1B4D8E` · Secondary `#2D8B5E` · Accent `#E8722A`
- Fondo `#F8FAFB` · Superficie `#FFFFFF` · Texto `#1A1A2E`
- Sedes: Frutillar `#2563EB` · Puerto Varas `#7C3AED` · Puerto Montt `#059669`

## Flujo

```
[Splash] → [Onboarding: elegir perfil] → [Tabs]
                                            ├─ Home
                                            ├─ Programa
                                            ├─ Sedes
                                            ├─ Chat IA
                                            └─ Perfil
```

### 1. Onboarding
Selección de perfil con 3 tarjetas: Estudiante · Docente · Directivo.
Define el filtrado del programa. Sin registro (acceso anónimo).

### 2. Home
- Hero card azul: nombre del congreso, tema, **countdown** de días.
- 4 accesos rápidos: Programa, Sedes, Traslados, Chat IA.
- "Próximas actividades" filtradas por el perfil elegido.
- Pull-to-refresh = sincroniza con la nube.

### 3. Programa  *(feature #1, MVP innegociable)*
- DayTabs (Lun 19 … Vie 23).
- Toggle "filtrar por mi perfil".
- ActivityCards color-coded por tipo, con hora, sede y estrella para guardar en agenda.

### 4. Sedes
- Card por sede (color de ciudad), dirección, días de uso.
- **Banner de ubicación** → distancia real usuario→sede (geolocalización).
- Botón "Cómo llegar" → abre mapa nativo (Google/Apple Maps).
- Tabla de distancias entre sedes.

### 5. Chat IA
- Burbujas de conversación, sugerencias, indicador de "escribiendo".
- Motor FAQ offline (keyword matching) → upgrade a Gemini en versión final.

### 6. Perfil
- Cambio de perfil, agenda personal (actividades con estrella), preferencias.

## Para el pitch (rúbrica)
- **Innovación (20%):** offline-first real + IA en el chat + geolocalización multisede.
- **UX (15%):** flujo de 1 decisión (perfil) → contenido personalizado; navegación por tabs.
- **Factibilidad (10%):** stack gratuito (Expo + Supabase free), ya funcionando.
