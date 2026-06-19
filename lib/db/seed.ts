import { getDatabase } from './connection';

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
