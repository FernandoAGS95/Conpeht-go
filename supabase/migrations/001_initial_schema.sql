-- =============================================
-- CONPEHT Go - Schema Inicial
-- XXXV Congreso CONPEHT 2026
-- =============================================

-- PERFILES DE USUARIO
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT,
  role TEXT NOT NULL CHECK (role IN ('estudiante', 'docente', 'directivo', 'organizador')),
  institution TEXT,
  country TEXT DEFAULT 'Chile',
  avatar_url TEXT,
  expo_push_token TEXT,
  notification_prefs JSONB DEFAULT '{"general": true, "schedule_changes": true, "reminders": true}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- SEDES
CREATE TABLE venues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  description TEXT,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  image_url TEXT,
  color TEXT NOT NULL,
  google_maps_url TEXT,
  services JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ACTIVIDADES
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day_number INTEGER NOT NULL CHECK (day_number BETWEEN 1 AND 5),
  event_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME,
  title TEXT NOT NULL,
  description TEXT,
  activity_type TEXT NOT NULL CHECK (activity_type IN (
    'ceremonia', 'conferencia', 'panel', 'taller', 'concurso',
    'asamblea', 'foro', 'cultural', 'social', 'tour', 'libre',
    'traslado', 'registro', 'otro'
  )),
  venue_id UUID REFERENCES venues(id),
  sub_location TEXT,
  target_audience TEXT[] NOT NULL,
  is_highlighted BOOLEAN DEFAULT false,
  is_cancelled BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_activities_day ON activities(day_number);
CREATE INDEX idx_activities_date ON activities(event_date);
CREATE INDEX idx_activities_audience ON activities USING GIN(target_audience);

-- AGENDA PERSONAL
CREATE TABLE user_agenda (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  activity_id UUID NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
  reminder_minutes INTEGER DEFAULT 15,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, activity_id)
);

CREATE INDEX idx_user_agenda_user ON user_agenda(user_id);

-- TRASLADOS
CREATE TABLE transports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_date DATE NOT NULL,
  departure_time TIME NOT NULL,
  arrival_time_est TIME,
  origin_venue_id UUID REFERENCES venues(id),
  destination_venue_id UUID REFERENCES venues(id),
  origin_description TEXT,
  transport_type TEXT DEFAULT 'bus' CHECK (transport_type IN ('bus', 'transfer', 'walking')),
  capacity INTEGER,
  notes TEXT,
  is_cancelled BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_transports_date ON transports(event_date);

-- NOTIFICACIONES
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  notification_type TEXT NOT NULL CHECK (notification_type IN (
    'general', 'schedule_change', 'transport', 'emergency', 'reminder'
  )),
  target_audience TEXT[] DEFAULT '{todos}',
  related_activity_id UUID REFERENCES activities(id),
  is_sent BOOLEAN DEFAULT false,
  sent_at TIMESTAMPTZ,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- FAQ
CREATE TABLE faq (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'general', 'programa', 'sedes', 'transporte', 'inscripcion',
    'concursos', 'alojamiento', 'turismo', 'contacto'
  )),
  keywords TEXT[],
  priority INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_faq_keywords ON faq USING GIN(keywords);
CREATE INDEX idx_faq_category ON faq(category);

-- FEEDBACK
CREATE TABLE activity_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  activity_id UUID NOT NULL REFERENCES activities(id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, activity_id)
);

-- PUNTOS DE INTERES
CREATE TABLE points_of_interest (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT CHECK (category IN (
    'restaurant', 'cafe', 'attraction', 'pharmacy', 'hospital', 'atm', 'supermarket'
  )),
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  city TEXT NOT NULL,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- CONFIGURACION DEL EVENTO
CREATE TABLE event_config (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- SYNC LOG
CREATE TABLE sync_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name TEXT NOT NULL,
  last_modified TIMESTAMPTZ NOT NULL DEFAULT now(),
  change_type TEXT CHECK (change_type IN ('insert', 'update', 'delete')),
  record_id UUID NOT NULL
);

CREATE INDEX idx_sync_log_modified ON sync_log(last_modified);

-- TRIGGER DE SYNC
CREATE OR REPLACE FUNCTION log_sync_change()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO sync_log (table_name, last_modified, change_type, record_id)
  VALUES (TG_TABLE_NAME, now(), lower(TG_OP), COALESCE(NEW.id, OLD.id));
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER sync_activities AFTER INSERT OR UPDATE OR DELETE ON activities
  FOR EACH ROW EXECUTE FUNCTION log_sync_change();
CREATE TRIGGER sync_transports AFTER INSERT OR UPDATE OR DELETE ON transports
  FOR EACH ROW EXECUTE FUNCTION log_sync_change();
CREATE TRIGGER sync_venues AFTER INSERT OR UPDATE OR DELETE ON venues
  FOR EACH ROW EXECUTE FUNCTION log_sync_change();
CREATE TRIGGER sync_notifications AFTER INSERT OR UPDATE OR DELETE ON notifications
  FOR EACH ROW EXECUTE FUNCTION log_sync_change();
