export const COLORS = {
  primary: '#1B4D8E',
  secondary: '#2D8B5E',
  accent: '#E8722A',
  background: '#F8FAFB',
  surface: '#FFFFFF',
  text: '#1A1A2E',
  textLight: '#6B7280',
  textMuted: '#9CA3AF',
  border: '#E5E7EB',
  error: '#DC2626',
  success: '#059669',
  warning: '#D97706',

  venues: {
    frutillar: '#2563EB',
    puertoVaras: '#7C3AED',
    puertoMontt: '#059669',
  },

  activityTypes: {
    ceremonia: '#DC2626',
    conferencia: '#2563EB',
    panel: '#7C3AED',
    taller: '#059669',
    concurso: '#D97706',
    asamblea: '#6B7280',
    foro: '#0891B2',
    cultural: '#EC4899',
    social: '#F59E0B',
    tour: '#10B981',
    libre: '#9CA3AF',
    traslado: '#6366F1',
    registro: '#8B5CF6',
    otro: '#6B7280',
  },
} as const;

export const CONGRESS = {
  name: 'XXXV Congreso CONPEHT 2026',
  shortName: 'CONPEHT 2026',
  theme: 'Diseño de experiencias en la era de la IA',
  startDate: '2026-10-19',
  endDate: '2026-10-23',
  region: 'Región de Los Lagos',
  country: 'Chile',
  totalDays: 5,
  expectedAttendees: 700,
  language: 'es',
  days: [
    { number: 1, date: '2026-10-19', label: 'Lun 19', city: 'Frutillar' },
    { number: 2, date: '2026-10-20', label: 'Mar 20', city: 'Puerto Varas' },
    { number: 3, date: '2026-10-21', label: 'Mié 21', city: 'Puerto Montt' },
    { number: 4, date: '2026-10-22', label: 'Jue 22', city: 'Región' },
    { number: 5, date: '2026-10-23', label: 'Vie 23', city: 'Puerto Varas' },
  ],
} as const;

export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const SYNC_INTERVAL_MS = 5 * 60 * 1000;
export const REMINDER_DEFAULT_MINUTES = 15;
