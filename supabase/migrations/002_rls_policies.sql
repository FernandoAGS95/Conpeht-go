-- =============================================
-- Row Level Security Policies
-- =============================================

-- PROFILES
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Perfil publico lectura" ON profiles FOR SELECT USING (true);
CREATE POLICY "Perfil propio edicion" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Perfil propio insercion" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- VENUES (publico lectura)
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Sedes publicas" ON venues FOR SELECT USING (true);
CREATE POLICY "Sedes solo organizadores" ON venues FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'organizador')
);

-- ACTIVITIES (publico lectura)
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Programa publico" ON activities FOR SELECT USING (true);
CREATE POLICY "Programa solo organizadores edit" ON activities
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'organizador')
  );
CREATE POLICY "Programa solo organizadores insert" ON activities
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'organizador')
  );

-- USER AGENDA (privada por usuario)
ALTER TABLE user_agenda ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Agenda propia" ON user_agenda FOR ALL USING (auth.uid() = user_id);

-- TRANSPORTS (publico lectura)
ALTER TABLE transports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Traslados publicos" ON transports FOR SELECT USING (true);

-- NOTIFICATIONS (publico lectura, org escribe)
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Notificaciones lectura" ON notifications FOR SELECT USING (true);
CREATE POLICY "Notificaciones solo organizadores" ON notifications
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'organizador')
  );

-- FAQ (publico lectura)
ALTER TABLE faq ENABLE ROW LEVEL SECURITY;
CREATE POLICY "FAQ publica" ON faq FOR SELECT USING (true);

-- FEEDBACK (propio)
ALTER TABLE activity_feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Feedback insercion propia" ON activity_feedback
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Feedback lectura propia" ON activity_feedback
  FOR SELECT USING (auth.uid() = user_id);

-- POINTS OF INTEREST (publico)
ALTER TABLE points_of_interest ENABLE ROW LEVEL SECURITY;
CREATE POLICY "POI publico" ON points_of_interest FOR SELECT USING (true);

-- EVENT CONFIG (publico lectura)
ALTER TABLE event_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Config publica" ON event_config FOR SELECT USING (true);

-- SYNC LOG (publico lectura)
ALTER TABLE sync_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Sync log publico" ON sync_log FOR SELECT USING (true);
