import * as SQLite from 'expo-sqlite';
import type { Activity, Venue, Transport, FAQ, SyncMeta } from '@/types';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('conpeht.db');
    await initializeDatabase(db);
  }
  return db;
}

async function initializeDatabase(database: SQLite.SQLiteDatabase) {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS venues (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      city TEXT NOT NULL,
      address TEXT NOT NULL,
      description TEXT,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      image_url TEXT,
      color TEXT NOT NULL,
      google_maps_url TEXT,
      services TEXT
    );

    CREATE TABLE IF NOT EXISTS activities (
      id TEXT PRIMARY KEY,
      day_number INTEGER NOT NULL,
      event_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT,
      title TEXT NOT NULL,
      description TEXT,
      activity_type TEXT NOT NULL,
      venue_id TEXT,
      sub_location TEXT,
      target_audience TEXT NOT NULL,
      is_highlighted INTEGER DEFAULT 0,
      is_cancelled INTEGER DEFAULT 0,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS transports (
      id TEXT PRIMARY KEY,
      event_date TEXT NOT NULL,
      departure_time TEXT NOT NULL,
      arrival_time_est TEXT,
      origin_venue_id TEXT,
      destination_venue_id TEXT,
      origin_description TEXT,
      transport_type TEXT DEFAULT 'bus',
      capacity INTEGER,
      notes TEXT,
      is_cancelled INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS faq (
      id TEXT PRIMARY KEY,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      category TEXT NOT NULL,
      keywords TEXT,
      priority INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS user_agenda (
      id TEXT PRIMARY KEY,
      activity_id TEXT NOT NULL,
      reminder_minutes INTEGER DEFAULT 15,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS sync_meta (
      table_name TEXT PRIMARY KEY,
      last_synced_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_activities_day ON activities(day_number);
    CREATE INDEX IF NOT EXISTS idx_activities_type ON activities(activity_type);
  `);
}

export async function getVenues(): Promise<Venue[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<Record<string, unknown>>('SELECT * FROM venues');
  return rows.map(parseVenueRow);
}

export async function getActivitiesByDay(dayNumber: number): Promise<Activity[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<Record<string, unknown>>(
    'SELECT a.*, v.name as venue_name, v.short_name as venue_short_name, v.city as venue_city, v.color as venue_color FROM activities a LEFT JOIN venues v ON a.venue_id = v.id WHERE a.day_number = ? ORDER BY a.sort_order, a.start_time',
    [dayNumber]
  );
  return rows.map(parseActivityRow);
}

export async function getActivitiesByDayAndRole(dayNumber: number, role: string): Promise<Activity[]> {
  const activities = await getActivitiesByDay(dayNumber);
  return activities.filter(a =>
    a.target_audience.includes('todos') || a.target_audience.includes(role as any)
  );
}

export async function getAllActivities(): Promise<Activity[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<Record<string, unknown>>(
    'SELECT a.*, v.name as venue_name, v.short_name as venue_short_name, v.city as venue_city, v.color as venue_color FROM activities a LEFT JOIN venues v ON a.venue_id = v.id ORDER BY a.day_number, a.sort_order, a.start_time'
  );
  return rows.map(parseActivityRow);
}

export async function getTransportsByDate(date: string): Promise<Transport[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM transports WHERE event_date = ? ORDER BY departure_time',
    [date]
  );
  return rows.map(parseTransportRow);
}

export async function getFAQs(): Promise<FAQ[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM faq WHERE is_active = 1 ORDER BY priority DESC'
  );
  return rows.map(parseFAQRow);
}

export async function searchFAQ(query: string): Promise<FAQ[]> {
  const database = await getDatabase();
  const normalizedQuery = query.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const rows = await database.getAllAsync<Record<string, unknown>>(
    'SELECT * FROM faq WHERE is_active = 1 ORDER BY priority DESC'
  );
  const faqs = rows.map(parseFAQRow);

  return faqs.filter(faq => {
    const questionNorm = faq.question.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const keywordsMatch = faq.keywords.some(k =>
      normalizedQuery.includes(k.normalize('NFD').replace(/[̀-ͯ]/g, ''))
    );
    return keywordsMatch || questionNorm.includes(normalizedQuery) || normalizedQuery.includes(questionNorm);
  });
}

export async function getUserAgendaIds(): Promise<string[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<{ activity_id: string }>('SELECT activity_id FROM user_agenda');
  return rows.map(r => r.activity_id);
}

export async function addToAgenda(activityId: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    'INSERT OR IGNORE INTO user_agenda (id, activity_id, reminder_minutes) VALUES (?, ?, 15)',
    [Date.now().toString(), activityId]
  );
}

export async function removeFromAgenda(activityId: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM user_agenda WHERE activity_id = ?', [activityId]);
}

export async function seedFromJSON(data: {
  venues: any[];
  activities: any[];
  transports: any[];
  faq: any[];
}) {
  const database = await getDatabase();

  await database.execAsync('DELETE FROM venues; DELETE FROM activities; DELETE FROM transports; DELETE FROM faq;');

  for (const v of data.venues) {
    await database.runAsync(
      'INSERT INTO venues (id, name, short_name, city, address, description, latitude, longitude, image_url, color, google_maps_url, services) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [v.id, v.name, v.short_name, v.city, v.address, v.description || null, v.latitude, v.longitude, v.image_url || null, v.color, v.google_maps_url || null, v.services ? JSON.stringify(v.services) : null]
    );
  }

  for (const a of data.activities) {
    const id = `act-${a.day_number}-${a.sort_order}`;
    await database.runAsync(
      'INSERT INTO activities (id, day_number, event_date, start_time, end_time, title, description, activity_type, venue_id, sub_location, target_audience, is_highlighted, is_cancelled, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, a.day_number, a.event_date, a.start_time, a.end_time || null, a.title, a.description || null, a.activity_type, a.venue_id, a.sub_location || null, JSON.stringify(a.target_audience), a.is_highlighted ? 1 : 0, 0, a.sort_order]
    );
  }

  for (let i = 0; i < data.transports.length; i++) {
    const t = data.transports[i];
    await database.runAsync(
      'INSERT INTO transports (id, event_date, departure_time, arrival_time_est, origin_venue_id, destination_venue_id, origin_description, transport_type, capacity, notes, is_cancelled) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [`transport-${i}`, t.event_date, t.departure_time, t.arrival_time_est || null, t.origin_venue_id, t.destination_venue_id, t.origin_description || null, t.transport_type, t.capacity || null, t.notes || null, 0]
    );
  }

  for (let i = 0; i < data.faq.length; i++) {
    const f = data.faq[i];
    await database.runAsync(
      'INSERT INTO faq (id, question, answer, category, keywords, priority, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [`faq-${i}`, f.question, f.answer, f.category, JSON.stringify(f.keywords), f.priority, 1]
    );
  }

  await database.runAsync(
    'INSERT OR REPLACE INTO sync_meta (table_name, last_synced_at) VALUES (?, ?)',
    ['initial_seed', new Date().toISOString()]
  );
}

function parseVenueRow(row: Record<string, unknown>): Venue {
  return {
    id: row.id as string,
    name: row.name as string,
    short_name: row.short_name as string,
    city: row.city as string,
    address: row.address as string,
    description: row.description as string | undefined,
    latitude: row.latitude as number,
    longitude: row.longitude as number,
    image_url: row.image_url as string | undefined,
    color: row.color as string,
    google_maps_url: row.google_maps_url as string | undefined,
    services: row.services ? JSON.parse(row.services as string) : undefined,
    created_at: '',
  };
}

function parseActivityRow(row: Record<string, unknown>): Activity {
  return {
    id: row.id as string,
    day_number: row.day_number as number,
    event_date: row.event_date as string,
    start_time: row.start_time as string,
    end_time: row.end_time as string | undefined,
    title: row.title as string,
    description: row.description as string | undefined,
    activity_type: row.activity_type as Activity['activity_type'],
    venue_id: row.venue_id as string,
    sub_location: row.sub_location as string | undefined,
    target_audience: JSON.parse(row.target_audience as string),
    is_highlighted: (row.is_highlighted as number) === 1,
    is_cancelled: (row.is_cancelled as number) === 1,
    sort_order: row.sort_order as number,
    created_at: '',
    updated_at: '',
    venue: row.venue_name ? {
      id: row.venue_id as string,
      name: row.venue_name as string,
      short_name: row.venue_short_name as string,
      city: row.venue_city as string,
      color: row.venue_color as string,
      address: '',
      latitude: 0,
      longitude: 0,
      created_at: '',
    } : undefined,
  };
}

function parseTransportRow(row: Record<string, unknown>): Transport {
  return {
    id: row.id as string,
    event_date: row.event_date as string,
    departure_time: row.departure_time as string,
    arrival_time_est: row.arrival_time_est as string | undefined,
    origin_venue_id: row.origin_venue_id as string,
    destination_venue_id: row.destination_venue_id as string,
    origin_description: row.origin_description as string | undefined,
    transport_type: row.transport_type as Transport['transport_type'],
    capacity: row.capacity as number | undefined,
    notes: row.notes as string | undefined,
    is_cancelled: (row.is_cancelled as number) === 1,
    created_at: '',
  };
}

function parseFAQRow(row: Record<string, unknown>): FAQ {
  return {
    id: row.id as string,
    question: row.question as string,
    answer: row.answer as string,
    category: row.category as FAQ['category'],
    keywords: JSON.parse(row.keywords as string),
    priority: row.priority as number,
    is_active: (row.is_active as number) === 1,
    created_at: '',
  };
}
