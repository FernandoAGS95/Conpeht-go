export type UserRole = 'estudiante' | 'docente' | 'directivo' | 'organizador';

export type ActivityType =
  | 'ceremonia' | 'conferencia' | 'panel' | 'taller' | 'concurso'
  | 'asamblea' | 'foro' | 'cultural' | 'social' | 'tour'
  | 'libre' | 'traslado' | 'registro' | 'otro';

export type TargetAudience = UserRole | 'todos';

export interface Profile {
  id: string;
  full_name: string;
  email?: string;
  role: UserRole;
  institution?: string;
  country: string;
  avatar_url?: string;
  expo_push_token?: string;
  notification_prefs: NotificationPrefs;
  approved: boolean;
  approved_at?: string;
  approved_by?: string;
  created_at: string;
  updated_at: string;
}

export interface NotificationPrefs {
  general: boolean;
  schedule_changes: boolean;
  reminders: boolean;
}

export interface Venue {
  id: string;
  name: string;
  short_name: string;
  city: string;
  address: string;
  description?: string;
  latitude: number;
  longitude: number;
  image_url?: string;
  color: string;
  google_maps_url?: string;
  services?: VenueServices;
  created_at: string;
}

export interface VenueServices {
  wifi?: boolean;
  parking?: boolean;
  food?: boolean;
  accessibility?: boolean;
}

export interface Activity {
  id: string;
  day_number: number;
  event_date: string;
  start_time: string;
  end_time?: string;
  title: string;
  description?: string;
  activity_type: ActivityType;
  venue_id: string;
  sub_location?: string;
  target_audience: TargetAudience[];
  is_highlighted: boolean;
  is_cancelled: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  venue?: Venue;
}

export interface UserAgendaItem {
  id: string;
  user_id: string;
  activity_id: string;
  reminder_minutes: number;
  notes?: string;
  created_at: string;
  activity?: Activity;
}

export interface Transport {
  id: string;
  event_date: string;
  departure_time: string;
  arrival_time_est?: string;
  origin_venue_id: string;
  destination_venue_id: string;
  origin_description?: string;
  transport_type: 'bus' | 'transfer' | 'walking';
  capacity?: number;
  notes?: string;
  is_cancelled: boolean;
  created_at: string;
  origin_venue?: Venue;
  destination_venue?: Venue;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  notification_type: 'general' | 'schedule_change' | 'transport' | 'emergency' | 'reminder';
  target_audience: TargetAudience[];
  related_activity_id?: string;
  is_sent: boolean;
  sent_at?: string;
  created_by?: string;
  created_at: string;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: FAQCategory;
  keywords: string[];
  priority: number;
  is_active: boolean;
  created_at: string;
}

export type FAQCategory =
  | 'general' | 'programa' | 'sedes' | 'transporte'
  | 'inscripcion' | 'concursos' | 'alojamiento' | 'turismo' | 'contacto';

export interface ActivityFeedback {
  id: string;
  user_id: string;
  activity_id: string;
  rating: number;
  comment?: string;
  created_at: string;
}

export interface PointOfInterest {
  id: string;
  name: string;
  description?: string;
  category: 'restaurant' | 'cafe' | 'attraction' | 'pharmacy' | 'hospital' | 'atm' | 'supermarket';
  latitude: number;
  longitude: number;
  city: string;
  image_url?: string;
  created_at: string;
}

export interface Route {
  id: string;
  name: string;
  description?: string;
  day_number?: number;
  is_predefined: boolean;
  color: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  stops?: RouteStop[];
}

export interface RouteStop {
  id: string;
  route_id: string;
  stop_order: number;
  venue_id?: string;
  poi_id?: string;
  label: string;
  latitude?: number;
  longitude?: number;
  arrival_time?: string;
  notes?: string;
}

export interface RouteAssignment {
  id: string;
  route_id: string;
  user_id: string;
  assigned_by?: string;
  created_at: string;
  route?: Route;
}

export interface EventConfig {
  key: string;
  value: Record<string, unknown>;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface SyncMeta {
  table_name: string;
  last_synced_at: string;
}
