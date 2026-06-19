import type { Activity, Venue, Transport, FAQ } from '@/types';
import { getDatabase } from './connection';
import { parseVenueRow, parseActivityRow, parseTransportRow, parseFAQRow } from './parsers';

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
