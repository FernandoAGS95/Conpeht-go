// =====================================================================
// Carga el contenido del congreso (seed.json) a un proyecto Supabase.
//
// USO:
//   1. Crea el proyecto en https://supabase.com y corre las migraciones
//      (supabase/migrations/001_initial_schema.sql y 002_rls_policies.sql)
//      en el SQL Editor.
//   2. En .env agrega (ademas de las EXPO_PUBLIC_*):
//        SUPABASE_URL=https://xxxx.supabase.co
//        SUPABASE_SERVICE_ROLE_KEY=eyJ...   (Settings > API > service_role)
//   3. node scripts/seed-supabase.mjs
//
// El service_role key salta RLS para poder insertar. NUNCA lo subas al repo
// ni lo pongas en el cliente: es solo para este script local.
// =====================================================================
// Node < 22 no trae WebSocket nativo; supabase-js lo exige al crear el cliente.
// Polyfill solo para este script local (la app movil no lo necesita).
import WebSocket from 'ws';
globalThis.WebSocket ??= WebSocket;

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Carga simple de .env (sin dependencias extra).
try {
  const env = readFileSync(join(__dirname, '..', '.env'), 'utf8');
  for (const line of env.split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) process.env[m[1]] ??= m[2].replace(/^["']|["']$/g, '');
  }
} catch {
  /* sin .env, se usa el environment real */
}

const URL = process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!URL || !KEY) {
  console.error('Falta SUPABASE_URL y/o SUPABASE_SERVICE_ROLE_KEY en .env');
  process.exit(1);
}

const supabase = createClient(URL, KEY, { auth: { persistSession: false } });
const seed = JSON.parse(readFileSync(join(__dirname, '..', 'assets', 'data', 'seed.json'), 'utf8'));

async function run() {
  console.log('Limpiando tablas...');
  for (const t of ['transports', 'activities', 'faq', 'venues']) {
    await supabase.from(t).delete().neq('id', '00000000-0000-0000-0000-000000000000');
  }

  console.log(`Insertando ${seed.venues.length} sedes...`);
  const venueMap = {}; // slug del seed -> uuid real
  for (const v of seed.venues) {
    const { id: slug, ...rest } = v;
    const { data, error } = await supabase.from('venues').insert(rest).select('id').single();
    if (error) throw new Error(`venue ${slug}: ${error.message}`);
    venueMap[slug] = data.id;
  }

  console.log(`Insertando ${seed.activities.length} actividades...`);
  const activities = seed.activities.map((a) => ({
    ...a,
    venue_id: a.venue_id ? venueMap[a.venue_id] ?? null : null,
  }));
  const { error: aErr } = await supabase.from('activities').insert(activities);
  if (aErr) throw new Error(`activities: ${aErr.message}`);

  console.log(`Insertando ${seed.transports.length} traslados...`);
  const transports = seed.transports.map((t) => ({
    ...t,
    origin_venue_id: t.origin_venue_id ? venueMap[t.origin_venue_id] ?? null : null,
    destination_venue_id: t.destination_venue_id ? venueMap[t.destination_venue_id] ?? null : null,
  }));
  const { error: tErr } = await supabase.from('transports').insert(transports);
  if (tErr) throw new Error(`transports: ${tErr.message}`);

  console.log(`Insertando ${seed.faq.length} FAQ...`);
  const { error: fErr } = await supabase.from('faq').insert(seed.faq);
  if (fErr) throw new Error(`faq: ${fErr.message}`);

  console.log('\n✅ Datos cargados a Supabase. Ahora la app sincroniza al abrir o al hacer pull-to-refresh.');
}

run().catch((e) => {
  console.error('\n❌ Error:', e.message);
  process.exit(1);
});
