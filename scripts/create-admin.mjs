// =====================================================================
// Crea (o repara) una cuenta ADMIN (organizador, aprobado) en Supabase.
// USO:  node scripts/create-admin.mjs <email> <password> ["Nombre"]
// Lee SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY del .env.
// El email/password NO quedan en el archivo: se pasan por argumento.
// =====================================================================
import WebSocket from 'ws';
globalThis.WebSocket ??= WebSocket;

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
try {
  const env = readFileSync(join(__dirname, '..', '.env'), 'utf8');
  for (const line of env.split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) process.env[m[1]] ??= m[2].replace(/^["']|["']$/g, '');
  }
} catch {}

const URL = process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const [email, password, name = 'Administrador CONPEHT'] = process.argv.slice(2);

if (!URL || !KEY) { console.error('Falta SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY en .env'); process.exit(1); }
if (!email || !password) { console.error('Uso: node scripts/create-admin.mjs <email> <password> ["Nombre"]'); process.exit(1); }

const supabase = createClient(URL, KEY, { auth: { persistSession: false } });

async function run() {
  // 1. Verifica que la migración 003 esté aplicada (columna approved).
  const probe = await supabase.from('profiles').select('approved').limit(1);
  if (probe.error) {
    console.error('❌ La migración 003 no parece aplicada (columna "approved" ausente):', probe.error.message);
    process.exit(1);
  }
  console.log('✓ Migración 003 OK (columna approved presente)');

  // 2. Crea el usuario (email_confirm = no requiere verificar correo).
  let userId;
  const created = await supabase.auth.admin.createUser({
    email, password, email_confirm: true,
    user_metadata: { full_name: name, role: 'organizador', country: 'Chile' },
  });
  if (created.error) {
    if (!/already|registered|exists/i.test(created.error.message)) throw created.error;
    console.log('• El usuario ya existía; lo busco para actualizarlo…');
    const { data: list } = await supabase.auth.admin.listUsers();
    userId = list.users.find((u) => u.email === email)?.id;
    if (userId) await supabase.auth.admin.updateUserById(userId, { password });
  } else {
    userId = created.data.user.id;
    console.log('✓ Usuario auth creado');
  }
  if (!userId) throw new Error('No se pudo obtener el id del usuario');

  // 3. Asegura el perfil como organizador + aprobado (upsert por si el trigger no corrió).
  const up = await supabase.from('profiles').upsert({
    id: userId, full_name: name, email, role: 'organizador',
    country: 'Chile', approved: true, approved_at: new Date().toISOString(),
  }, { onConflict: 'id' });
  if (up.error) throw up.error;

  console.log('\n✅ Admin listo:');
  console.log('   email:', email);
  console.log('   rol:   organizador (approved=true)');
  console.log('   id:    ', userId);
}

run().catch((e) => { console.error('\n❌ Error:', e.message); process.exit(1); });
