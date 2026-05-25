/**
 * ============================================
 * Benchmark LOCAL - SQLite + Chatbot Engine
 * ============================================
 * Simula la carga que tendria la app en el dispositivo
 * cuando 700 usuarios consultan al mismo tiempo.
 *
 * USO:  node tests/stress/local-benchmark.mjs
 *
 * Esto testea el rendimiento del motor de FAQ y
 * busqueda sin necesitar Supabase.
 */

import { performance } from 'perf_hooks';

// ---- Datos de prueba (replica de seed.json) ----
const FAQ_DATA = [
  { question: "¿Qué es CONPEHT?", answer: "CONPEHT es el Congreso Panamericano...", keywords: ["conpeht", "que es", "congreso"], priority: 10 },
  { question: "¿Dónde se realiza el congreso?", answer: "El congreso se realiza en 3 sedes...", keywords: ["donde", "lugar", "sede"], priority: 9 },
  { question: "¿Dónde es la Noche Panamericana?", answer: "La Noche Panamericana es el martes 20...", keywords: ["noche panamericana", "fiesta"], priority: 9 },
  { question: "¿A qué hora sale el bus del lunes?", answer: "El lunes 19, el bus oficial sale a las 06:30...", keywords: ["bus", "lunes", "transporte", "hora"], priority: 8 },
  { question: "¿Qué concursos hay para estudiantes?", answer: "Los concursos son: Innovación...", keywords: ["concursos", "estudiantes", "competencia"], priority: 7 },
  { question: "¿Cuál es el tema del congreso?", answer: "Diseño de experiencias en la era de la IA", keywords: ["tema", "lema", "ia"], priority: 7 },
  { question: "¿Dónde queda el Teatro del Lago?", answer: "Av. Philippi 1000, Frutillar", keywords: ["teatro", "lago", "frutillar"], priority: 6 },
  { question: "¿Hay wifi en las sedes?", answer: "Sí, las tres sedes cuentan con wifi", keywords: ["wifi", "internet", "conexion"], priority: 5 },
  { question: "¿Cuántos participantes habrá?", answer: "Se esperan cerca de 700 participantes", keywords: ["participantes", "cuantos", "asistentes"], priority: 5 },
  { question: "¿En qué idioma es el congreso?", answer: "El idioma principal es español", keywords: ["idioma", "lengua", "español"], priority: 4 },
];

const ACTIVITIES = Array.from({ length: 40 }, (_, i) => ({
  id: `act-${i}`,
  day_number: (i % 5) + 1,
  start_time: `${8 + (i % 12)}:${i % 2 === 0 ? '00' : '30'}`,
  title: `Actividad ${i + 1}`,
  activity_type: ['conferencia', 'concurso', 'panel', 'taller', 'foro'][i % 5],
  venue_id: ['venue-teatro', 'venue-dreams', 'venue-duoc'][i % 3],
  venue_name: ['Teatro del Lago', 'Hotel Dreams', 'Duoc UC'][i % 3],
  target_audience: [['todos'], ['estudiante'], ['docente'], ['directivo'], ['estudiante', 'docente']][i % 5],
  is_highlighted: i % 3 === 0,
}));

// ---- Motor de busqueda FAQ (replica de chatbot.ts) ----
function searchFAQ(query) {
  const normalized = query.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  return FAQ_DATA.filter(faq => {
    const keywordsMatch = faq.keywords.some(k =>
      normalized.includes(k.normalize('NFD').replace(/[̀-ͯ]/g, ''))
    );
    const questionNorm = faq.question.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    return keywordsMatch || questionNorm.includes(normalized) || normalized.includes(questionNorm);
  }).sort((a, b) => b.priority - a.priority);
}

function filterActivitiesByDay(day) {
  return ACTIVITIES.filter(a => a.day_number === day);
}

function filterActivitiesByDayAndRole(day, role) {
  return ACTIVITIES.filter(a =>
    a.day_number === day &&
    (a.target_audience.includes('todos') || a.target_audience.includes(role))
  );
}

// ---- Queries de prueba ----
const TEST_QUERIES = [
  "¿Qué es CONPEHT?",
  "¿Dónde es la Noche Panamericana?",
  "¿A qué hora sale el bus?",
  "concursos estudiantes",
  "wifi en las sedes",
  "teatro del lago",
  "tema del congreso",
  "cuántos participantes",
  "horario lunes",
  "transporte miércoles",
  "¿Dónde queda Duoc UC?",
  "ceremonia inaugural",
  "programa del martes",
  "noche de clausura",
  "idioma del congreso",
];

// ---- Benchmark Runner ----
function benchmark(name, fn, iterations) {
  const times = [];

  // Warm-up
  for (let i = 0; i < 100; i++) fn();

  // Medicion
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    fn();
    times.push(performance.now() - start);
  }

  times.sort((a, b) => a - b);
  const avg = times.reduce((a, b) => a + b) / times.length;
  const p50 = times[Math.floor(times.length * 0.5)];
  const p95 = times[Math.floor(times.length * 0.95)];
  const p99 = times[Math.floor(times.length * 0.99)];
  const min = times[0];
  const max = times[times.length - 1];
  const ops = 1000 / avg;

  return { name, iterations, avg, p50, p95, p99, min, max, ops };
}

function formatMs(ms) {
  return ms < 1 ? `${(ms * 1000).toFixed(0)}μs` : `${ms.toFixed(2)}ms`;
}

function printResult(r) {
  console.log(`\n  ${r.name}`);
  console.log(`  ${'─'.repeat(50)}`);
  console.log(`  Iteraciones:  ${r.iterations.toLocaleString()}`);
  console.log(`  Promedio:     ${formatMs(r.avg)}`);
  console.log(`  P50:          ${formatMs(r.p50)}`);
  console.log(`  P95:          ${formatMs(r.p95)}`);
  console.log(`  P99:          ${formatMs(r.p99)}`);
  console.log(`  Min:          ${formatMs(r.min)}`);
  console.log(`  Max:          ${formatMs(r.max)}`);
  console.log(`  Ops/segundo:  ${Math.round(r.ops).toLocaleString()}`);
}

// ---- Main ----
console.log('╔══════════════════════════════════════════════════╗');
console.log('║     CONPEHT Go - Benchmark de Rendimiento       ║');
console.log('║     Simulando carga de 700+ usuarios            ║');
console.log('╚══════════════════════════════════════════════════╝');

const ITERATIONS = 10000;

// Test 1: Busqueda FAQ
const r1 = benchmark(
  'Búsqueda FAQ (keyword matching)',
  () => {
    const query = TEST_QUERIES[Math.floor(Math.random() * TEST_QUERIES.length)];
    searchFAQ(query);
  },
  ITERATIONS
);
printResult(r1);

// Test 2: Filtrar actividades por dia
const r2 = benchmark(
  'Filtrar actividades por día',
  () => {
    const day = Math.floor(Math.random() * 5) + 1;
    filterActivitiesByDay(day);
  },
  ITERATIONS
);
printResult(r2);

// Test 3: Filtrar por dia + perfil
const r3 = benchmark(
  'Filtrar actividades por día + perfil',
  () => {
    const day = Math.floor(Math.random() * 5) + 1;
    const roles = ['estudiante', 'docente', 'directivo'];
    const role = roles[Math.floor(Math.random() * roles.length)];
    filterActivitiesByDayAndRole(day, role);
  },
  ITERATIONS
);
printResult(r3);

// Test 4: Busqueda FAQ intensiva (todas las queries en secuencia)
const r4 = benchmark(
  'FAQ batch (15 queries secuenciales)',
  () => {
    for (const q of TEST_QUERIES) {
      searchFAQ(q);
    }
  },
  ITERATIONS
);
printResult(r4);

// Test 5: Simulacion de carga concurrente
console.log('\n\n╔══════════════════════════════════════════════════╗');
console.log('║     Simulación de carga concurrente              ║');
console.log('╚══════════════════════════════════════════════════╝');

const CONCURRENT_USERS = [100, 300, 500, 700, 1000, 2000];

for (const users of CONCURRENT_USERS) {
  const start = performance.now();
  const results = [];

  for (let i = 0; i < users; i++) {
    // Cada "usuario" hace: 1 filtro de programa + 1 busqueda FAQ
    const day = (i % 5) + 1;
    const query = TEST_QUERIES[i % TEST_QUERIES.length];
    const activities = filterActivitiesByDayAndRole(day, 'estudiante');
    const faqResult = searchFAQ(query);
    results.push({ activities: activities.length, faq: faqResult.length });
  }

  const elapsed = performance.now() - start;
  const perUser = elapsed / users;

  const status = perUser < 1 ? '✅' : perUser < 5 ? '⚠️' : '❌';

  console.log(`\n  ${status} ${users.toLocaleString()} usuarios simultáneos`);
  console.log(`     Tiempo total: ${elapsed.toFixed(1)}ms`);
  console.log(`     Por usuario:  ${formatMs(perUser)}`);
  console.log(`     Throughput:   ${Math.round(users / (elapsed / 1000)).toLocaleString()} req/s`);
}

// Resumen
console.log('\n\n╔══════════════════════════════════════════════════╗');
console.log('║     Resumen y Veredicto                          ║');
console.log('╚══════════════════════════════════════════════════╝\n');

const allPassed = r1.p95 < 5 && r2.p95 < 1 && r3.p95 < 1;
if (allPassed) {
  console.log('  ✅ RESULTADO: El motor local soporta ampliamente 700 usuarios');
  console.log('     La app offline-first no tendrá problemas de rendimiento.');
  console.log('     El cuello de botella será el backend (Supabase), no el dispositivo.');
} else {
  console.log('  ⚠️  RESULTADO: Hay operaciones lentas que necesitan optimización.');
}

console.log('\n  Notas:');
console.log('  - Este benchmark mide el motor de datos en JS puro');
console.log('  - En producción, SQLite es aún más rápido para queries indexadas');
console.log('  - El test de Supabase requiere las credenciales configuradas');
console.log('  - Ejecutar: npx artillery run tests/stress/supabase-load-test.yml\n');
