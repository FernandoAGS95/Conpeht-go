-- =============================================
-- CONPEHT Go - Rutas, paradas y asignaciones
-- Migración 004
-- =============================================
-- Rutas predefinidas entre sedes (públicas) + base para que el admin
-- cree rutas y las asigne a participantes en la Fase B.
-- =============================================

-- RUTAS
CREATE TABLE IF NOT EXISTS routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  day_number INTEGER CHECK (day_number BETWEEN 1 AND 5),
  is_predefined BOOLEAN DEFAULT true,
  color TEXT DEFAULT '#1B4D8E',
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- PARADAS DE CADA RUTA (ordenadas). Una parada puede ser una sede, un POI
-- o un punto suelto (lat/long). Se denormaliza lat/long para pintar el mapa.
CREATE TABLE IF NOT EXISTS route_stops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id UUID NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  stop_order INTEGER NOT NULL,
  venue_id UUID REFERENCES venues(id),
  poi_id UUID REFERENCES points_of_interest(id),
  label TEXT NOT NULL,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  arrival_time TIME,
  notes TEXT,
  UNIQUE(route_id, stop_order)
);
CREATE INDEX IF NOT EXISTS idx_route_stops_route ON route_stops(route_id);

-- ASIGNACIÓN DE RUTAS A PARTICIPANTES (Fase B: el admin asigna)
CREATE TABLE IF NOT EXISTS route_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id UUID NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(route_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_route_assignments_user ON route_assignments(user_id);

-- =============================================
-- RLS
-- =============================================
ALTER TABLE routes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Rutas predefinidas publicas" ON routes
  FOR SELECT USING (is_predefined = true OR is_organizer(auth.uid()));
CREATE POLICY "Rutas admin gestiona" ON routes
  FOR ALL USING (is_organizer(auth.uid())) WITH CHECK (is_organizer(auth.uid()));

ALTER TABLE route_stops ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Stops lectura" ON route_stops
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM routes r
      WHERE r.id = route_id AND (r.is_predefined = true OR is_organizer(auth.uid()))
    )
  );
CREATE POLICY "Stops admin gestiona" ON route_stops
  FOR ALL USING (is_organizer(auth.uid())) WITH CHECK (is_organizer(auth.uid()));

ALTER TABLE route_assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Asignaciones propias o admin" ON route_assignments
  FOR SELECT USING (auth.uid() = user_id OR is_organizer(auth.uid()));
CREATE POLICY "Asignaciones admin gestiona" ON route_assignments
  FOR ALL USING (is_organizer(auth.uid())) WITH CHECK (is_organizer(auth.uid()));

-- Sync triggers (reusa log_sync_change de la migración 001)
CREATE TRIGGER sync_routes AFTER INSERT OR UPDATE OR DELETE ON routes
  FOR EACH ROW EXECUTE FUNCTION log_sync_change();
CREATE TRIGGER sync_route_stops AFTER INSERT OR UPDATE OR DELETE ON route_stops
  FOR EACH ROW EXECUTE FUNCTION log_sync_change();

-- =============================================
-- SEED: rutas predefinidas entre las 3 sedes
-- (idempotente: solo si aún no hay rutas predefinidas)
-- Toma las sedes por ciudad y crea rutas origen→destino con sus 2 paradas.
-- =============================================
DO $$
DECLARE
  v_fru RECORD;
  v_pva RECORD;
  v_pmo RECORD;
  r_id UUID;
BEGIN
  IF EXISTS (SELECT 1 FROM routes WHERE is_predefined = true) THEN
    RAISE NOTICE 'Rutas predefinidas ya existen, se omite el seed.';
    RETURN;
  END IF;

  SELECT id, name, latitude, longitude INTO v_fru FROM venues WHERE city = 'Frutillar' LIMIT 1;
  SELECT id, name, latitude, longitude INTO v_pva FROM venues WHERE city = 'Puerto Varas' LIMIT 1;
  SELECT id, name, latitude, longitude INTO v_pmo FROM venues WHERE city = 'Puerto Montt' LIMIT 1;

  IF v_fru.id IS NULL OR v_pva.id IS NULL OR v_pmo.id IS NULL THEN
    RAISE NOTICE 'Faltan sedes; corre el seed de venues antes de las rutas.';
    RETURN;
  END IF;

  -- Frutillar -> Puerto Varas
  INSERT INTO routes (name, description, is_predefined, color)
  VALUES ('Frutillar → Puerto Varas', 'Traslado entre sedes (~30 km, ~30 min)', true, '#2563EB')
  RETURNING id INTO r_id;
  INSERT INTO route_stops (route_id, stop_order, venue_id, label, latitude, longitude) VALUES
    (r_id, 1, v_fru.id, v_fru.name, v_fru.latitude, v_fru.longitude),
    (r_id, 2, v_pva.id, v_pva.name, v_pva.latitude, v_pva.longitude);

  -- Puerto Varas -> Puerto Montt
  INSERT INTO routes (name, description, is_predefined, color)
  VALUES ('Puerto Varas → Puerto Montt', 'Traslado entre sedes (~20 km, ~25 min)', true, '#7C3AED')
  RETURNING id INTO r_id;
  INSERT INTO route_stops (route_id, stop_order, venue_id, label, latitude, longitude) VALUES
    (r_id, 1, v_pva.id, v_pva.name, v_pva.latitude, v_pva.longitude),
    (r_id, 2, v_pmo.id, v_pmo.name, v_pmo.latitude, v_pmo.longitude);

  -- Frutillar -> Puerto Montt
  INSERT INTO routes (name, description, is_predefined, color)
  VALUES ('Frutillar → Puerto Montt', 'Traslado entre sedes (~50 km, ~50 min)', true, '#059669')
  RETURNING id INTO r_id;
  INSERT INTO route_stops (route_id, stop_order, venue_id, label, latitude, longitude) VALUES
    (r_id, 1, v_fru.id, v_fru.name, v_fru.latitude, v_fru.longitude),
    (r_id, 2, v_pmo.id, v_pmo.name, v_pmo.latitude, v_pmo.longitude);

  RAISE NOTICE 'Rutas predefinidas creadas.';
END $$;
