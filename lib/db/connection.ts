import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('conpeht.db');
    await initializeSchema(db);
  }
  return db;
}

async function initializeSchema(database: SQLite.SQLiteDatabase) {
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
