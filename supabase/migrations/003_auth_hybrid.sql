-- =============================================
-- CONPEHT Go - Auth híbrido + validación admin
-- Migración 003
-- =============================================
-- Modelo: lo genérico (programa, sedes, FAQ, POIs) es PÚBLICO sin login.
-- Las features personales (agenda, feedback, rutas asignadas) requieren
-- usuario logueado Y aprobado por un organizador (admin).
-- =============================================

-- 1. Campos de aprobación en profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS approved BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES profiles(id);

-- 2. Helpers (SECURITY DEFINER = corren como owner y NO re-disparan RLS,
--    evitando recursión al consultar profiles dentro de políticas).
CREATE OR REPLACE FUNCTION is_organizer(uid UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE id = uid AND role = 'organizador');
$$;

CREATE OR REPLACE FUNCTION can_use_personal(uid UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = uid AND (approved = true OR role = 'organizador')
  );
$$;

-- 3. Crear perfil automáticamente al registrarse (queda PENDIENTE de aprobación).
--    Lee metadata enviada en el signUp (full_name, role, country, institution).
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role, country, institution, approved)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Participante'),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'estudiante'),
    COALESCE(NEW.raw_user_meta_data->>'country', 'Chile'),
    NEW.raw_user_meta_data->>'institution',
    false
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- 4. Políticas de profiles: el admin (organizador) puede ver/actualizar todos
--    (para aprobar). El usuario mantiene lectura pública y edición propia (001/002).
DROP POLICY IF EXISTS "Perfil admin gestiona" ON profiles;
CREATE POLICY "Perfil admin gestiona" ON profiles
  FOR UPDATE USING (is_organizer(auth.uid()));

-- 5. Gating de features PERSONALES: requieren aprobación.
--    AGENDA personal
DROP POLICY IF EXISTS "Agenda propia" ON user_agenda;
CREATE POLICY "Agenda propia aprobada" ON user_agenda
  FOR ALL
  USING (auth.uid() = user_id AND can_use_personal(auth.uid()))
  WITH CHECK (auth.uid() = user_id AND can_use_personal(auth.uid()));

--    FEEDBACK de actividades
DROP POLICY IF EXISTS "Feedback insercion propia" ON activity_feedback;
DROP POLICY IF EXISTS "Feedback lectura propia" ON activity_feedback;
CREATE POLICY "Feedback propio aprobado" ON activity_feedback
  FOR ALL
  USING (auth.uid() = user_id AND can_use_personal(auth.uid()))
  WITH CHECK (auth.uid() = user_id AND can_use_personal(auth.uid()));

-- Nota: para nombrar al primer organizador (admin), tras registrarte corre:
--   UPDATE profiles SET role = 'organizador', approved = true WHERE email = 'TU_EMAIL';
