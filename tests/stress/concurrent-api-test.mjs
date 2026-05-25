/**
 * ============================================
 * Test de Esfuerzo HTTP - Supabase API Directo
 * ============================================
 * Dispara miles de requests concurrentes contra Supabase
 * sin necesitar Artillery. Solo Node.js puro.
 *
 * USO:
 *   set EXPO_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
 *   set EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
 *   node tests/stress/concurrent-api-test.mjs
 *
 * O con argumentos:
 *   node tests/stress/concurrent-api-test.mjs --users 1000 --duration 30
 */

import { performance } from 'perf_hooks';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌ Configura las variables de entorno:');
  console.error('   set EXPO_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co');
  console.error('   set EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...');
  process.exit(1);
}

const args = process.argv.slice(2);
const getArg = (name, def) => {
  const idx = args.indexOf(`--${name}`);
  return idx !== -1 ? parseInt(args[idx + 1]) : def;
};

const TOTAL_USERS = getArg('users', 700);
const DURATION_SEC = getArg('duration', 20);
const RAMP_UP_SEC = getArg('ramp', 5);

const HEADERS = {
  'apikey': SUPABASE_KEY,
  'Authorization': `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
};

const ENDPOINTS = [
  { name: 'Programa Día 1', path: '/rest/v1/activities?day_number=eq.1&select=*,venue:venues(*)', weight: 30 },
  { name: 'Programa Día 2', path: '/rest/v1/activities?day_number=eq.2&select=*,venue:venues(*)', weight: 10 },
  { name: 'Programa Día 3', path: '/rest/v1/activities?day_number=eq.3&select=*,venue:venues(*)', weight: 10 },
  { name: 'Sedes', path: '/rest/v1/venues?select=*', weight: 15 },
  { name: 'Traslados', path: '/rest/v1/transports?select=*', weight: 10 },
  { name: 'FAQ', path: '/rest/v1/faq?is_active=eq.true&select=*&order=priority.desc', weight: 15 },
  { name: 'Notificaciones', path: '/rest/v1/notifications?select=*&order=created_at.desc&limit=20', weight: 5 },
  { name: 'Filtro estudiante', path: '/rest/v1/activities?target_audience=cs.{estudiante}&select=*', weight: 5 },
];

function pickEndpoint() {
  const total = ENDPOINTS.reduce((s, e) => s + e.weight, 0);
  let r = Math.random() * total;
  for (const ep of ENDPOINTS) {
    r -= ep.weight;
    if (r <= 0) return ep;
  }
  return ENDPOINTS[0];
}

const stats = {
  total: 0,
  success: 0,
  errors: 0,
  timeouts: 0,
  responseTimes: [],
  statusCodes: {},
  byEndpoint: {},
  startTime: 0,
};

async function makeRequest() {
  const ep = pickEndpoint();
  const url = `${SUPABASE_URL}${ep.path}`;
  const start = performance.now();

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const res = await fetch(url, { headers: HEADERS, signal: controller.signal });
    clearTimeout(timeout);

    const elapsed = performance.now() - start;

    stats.total++;
    stats.responseTimes.push(elapsed);
    stats.statusCodes[res.status] = (stats.statusCodes[res.status] || 0) + 1;

    if (!stats.byEndpoint[ep.name]) {
      stats.byEndpoint[ep.name] = { count: 0, times: [], errors: 0 };
    }
    stats.byEndpoint[ep.name].count++;
    stats.byEndpoint[ep.name].times.push(elapsed);

    if (res.ok) {
      stats.success++;
    } else {
      stats.errors++;
      stats.byEndpoint[ep.name].errors++;
    }
  } catch (err) {
    stats.total++;
    if (err.name === 'AbortError') {
      stats.timeouts++;
    } else {
      stats.errors++;
    }
  }
}

async function simulateUser(userId, durationMs) {
  const startAt = performance.now();
  while (performance.now() - startAt < durationMs) {
    await makeRequest();
    const thinkTime = 500 + Math.random() * 2000;
    await new Promise(r => setTimeout(r, thinkTime));
  }
}

function percentile(arr, p) {
  const sorted = [...arr].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length * p)] || 0;
}

function formatMs(ms) {
  return ms < 1 ? `${(ms * 1000).toFixed(0)}μs` : `${ms.toFixed(0)}ms`;
}

async function runTest() {
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║   CONPEHT Go - Test de Esfuerzo HTTP (Supabase)     ║');
  console.log('╚══════════════════════════════════════════════════════╝');
  console.log(`\n  Target:     ${SUPABASE_URL}`);
  console.log(`  Usuarios:   ${TOTAL_USERS}`);
  console.log(`  Duración:   ${DURATION_SEC}s`);
  console.log(`  Ramp-up:    ${RAMP_UP_SEC}s`);
  console.log(`  Endpoints:  ${ENDPOINTS.length}`);
  console.log(`\n  Iniciando...\n`);

  stats.startTime = performance.now();
  const promises = [];
  const usersPerSecond = Math.ceil(TOTAL_USERS / RAMP_UP_SEC);

  for (let i = 0; i < TOTAL_USERS; i++) {
    const delay = Math.floor(i / usersPerSecond) * 1000;
    const userDuration = (DURATION_SEC * 1000) - delay;

    promises.push(
      new Promise(resolve => {
        setTimeout(async () => {
          await simulateUser(i, userDuration);
          resolve();
        }, delay);
      })
    );
  }

  const progressInterval = setInterval(() => {
    const elapsed = (performance.now() - stats.startTime) / 1000;
    const rps = stats.total / elapsed;
    process.stdout.write(
      `\r  ⏳ ${elapsed.toFixed(0)}s | ${stats.total} requests | ${rps.toFixed(0)} req/s | ✅ ${stats.success} | ❌ ${stats.errors} | ⏱ ${stats.timeouts}`
    );
  }, 1000);

  await Promise.all(promises);
  clearInterval(progressInterval);

  const totalElapsed = (performance.now() - stats.startTime) / 1000;

  console.log('\n\n');
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║   Resultados                                        ║');
  console.log('╚══════════════════════════════════════════════════════╝');

  console.log(`\n  Resumen General`);
  console.log(`  ${'─'.repeat(50)}`);
  console.log(`  Total requests:     ${stats.total.toLocaleString()}`);
  console.log(`  Exitosos:           ${stats.success.toLocaleString()} (${(stats.success / stats.total * 100).toFixed(1)}%)`);
  console.log(`  Errores:            ${stats.errors.toLocaleString()}`);
  console.log(`  Timeouts:           ${stats.timeouts.toLocaleString()}`);
  console.log(`  Duración real:      ${totalElapsed.toFixed(1)}s`);
  console.log(`  Throughput:         ${(stats.total / totalElapsed).toFixed(1)} req/s`);

  if (stats.responseTimes.length > 0) {
    console.log(`\n  Tiempos de Respuesta`);
    console.log(`  ${'─'.repeat(50)}`);
    console.log(`  Promedio:           ${formatMs(stats.responseTimes.reduce((a, b) => a + b) / stats.responseTimes.length)}`);
    console.log(`  P50 (mediana):      ${formatMs(percentile(stats.responseTimes, 0.5))}`);
    console.log(`  P90:                ${formatMs(percentile(stats.responseTimes, 0.9))}`);
    console.log(`  P95:                ${formatMs(percentile(stats.responseTimes, 0.95))}`);
    console.log(`  P99:                ${formatMs(percentile(stats.responseTimes, 0.99))}`);
    console.log(`  Min:                ${formatMs(Math.min(...stats.responseTimes))}`);
    console.log(`  Max:                ${formatMs(Math.max(...stats.responseTimes))}`);
  }

  console.log(`\n  Status Codes`);
  console.log(`  ${'─'.repeat(50)}`);
  for (const [code, count] of Object.entries(stats.statusCodes).sort()) {
    const bar = '█'.repeat(Math.ceil(count / stats.total * 40));
    console.log(`  ${code}: ${count.toLocaleString().padStart(6)} ${bar}`);
  }

  console.log(`\n  Por Endpoint`);
  console.log(`  ${'─'.repeat(50)}`);
  for (const [name, data] of Object.entries(stats.byEndpoint)) {
    const avg = data.times.reduce((a, b) => a + b, 0) / data.times.length;
    const p95 = percentile(data.times, 0.95);
    console.log(`  ${name.padEnd(22)} ${data.count.toString().padStart(5)} req | avg ${formatMs(avg).padStart(6)} | p95 ${formatMs(p95).padStart(6)} | err ${data.errors}`);
  }

  // Veredicto
  console.log('\n');
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║   Veredicto                                         ║');
  console.log('╚══════════════════════════════════════════════════════╝\n');

  const errorRate = stats.errors / stats.total;
  const p95 = percentile(stats.responseTimes, 0.95);
  const avgRps = stats.total / totalElapsed;

  const checks = [
    { name: 'Tasa de error < 1%', pass: errorRate < 0.01, value: `${(errorRate * 100).toFixed(2)}%` },
    { name: 'P95 < 500ms', pass: p95 < 500, value: formatMs(p95) },
    { name: 'P99 < 1000ms', pass: percentile(stats.responseTimes, 0.99) < 1000, value: formatMs(percentile(stats.responseTimes, 0.99)) },
    { name: 'Throughput > 50 req/s', pass: avgRps > 50, value: `${avgRps.toFixed(1)} req/s` },
    { name: 'Timeouts < 1%', pass: stats.timeouts / stats.total < 0.01, value: `${(stats.timeouts / stats.total * 100).toFixed(2)}%` },
  ];

  for (const c of checks) {
    console.log(`  ${c.pass ? '✅' : '❌'} ${c.name.padEnd(25)} → ${c.value}`);
  }

  const allPassed = checks.every(c => c.pass);
  console.log(`\n  ${allPassed ? '🎉 APROBADO' : '⚠️  HAY PROBLEMAS'}: Supabase ${allPassed ? 'soporta' : 'NO soporta'} la carga de ${TOTAL_USERS} usuarios concurrentes.\n`);

  if (!allPassed) {
    console.log('  Recomendaciones:');
    if (p95 > 500) console.log('  - Activar offline-first para reducir requests al servidor');
    if (errorRate > 0.01) console.log('  - Considerar upgrade a Supabase Pro ($25/mes)');
    if (stats.timeouts > 0) console.log('  - Implementar retry con backoff exponencial');
    console.log('');
  }
}

runTest();
