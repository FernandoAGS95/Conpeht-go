import { supabase, isSupabaseConfigured } from './supabase';
import { getDatabase } from './db';

export type SyncResult =
  | { status: 'ok'; counts: { venues: number; activities: number; transports: number; faq: number }; at: string }
  | { status: 'skipped'; reason: 'not-configured' }
  | { status: 'error'; reason: string };

/**
 * Sync engine offline-first.
 *
 * Trae el contenido del congreso (sedes, actividades, traslados, FAQ) desde
 * Supabase y reemplaza la copia local en SQLite dentro de una transaccion.
 * Si Supabase no esta configurado o falla la red, NO toca los datos locales:
 * la app sigue funcionando con el seed precargado (requisito offline-first).
 */
export async function syncFromSupabase(): Promise<SyncResult> {
  if (!isSupabaseConfigured) {
    return { status: 'skipped', reason: 'not-configured' };
  }

  try {
    const [venuesRes, activitiesRes, transportsRes, faqRes] = await Promise.all([
      supabase.from('venues').select('*'),
      supabase.from('activities').select('*').order('day_number').order('sort_order'),
      supabase.from('transports').select('*').order('departure_time'),
      supabase.from('faq').select('*').eq('is_active', true).order('priority', { ascending: false }),
    ]);

    const firstError = venuesRes.error || activitiesRes.error || transportsRes.error || faqRes.error;
    if (firstError) {
      return { status: 'error', reason: firstError.message };
    }

    const venues = venuesRes.data ?? [];
    const activities = activitiesRes.data ?? [];
    const transports = transportsRes.data ?? [];
    const faq = faqRes.data ?? [];

    // Defensa: no vaciar el contenido local si la nube viene vacia.
    if (venues.length === 0 && activities.length === 0) {
      return { status: 'error', reason: 'remote-empty' };
    }

    const db = await getDatabase();
    const at = new Date().toISOString();

    await db.withExclusiveTransactionAsync(async (tx) => {
      await tx.execAsync('DELETE FROM venues; DELETE FROM activities; DELETE FROM transports; DELETE FROM faq;');

      for (const v of venues) {
        await tx.runAsync(
          'INSERT INTO venues (id, name, short_name, city, address, description, latitude, longitude, image_url, color, google_maps_url, services) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [v.id, v.name, v.short_name, v.city, v.address, v.description ?? null, v.latitude, v.longitude, v.image_url ?? null, v.color, v.google_maps_url ?? null, v.services ? JSON.stringify(v.services) : null]
        );
      }

      for (const a of activities) {
        await tx.runAsync(
          'INSERT INTO activities (id, day_number, event_date, start_time, end_time, title, description, activity_type, venue_id, sub_location, target_audience, is_highlighted, is_cancelled, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [a.id, a.day_number, a.event_date, a.start_time, a.end_time ?? null, a.title, a.description ?? null, a.activity_type, a.venue_id ?? null, a.sub_location ?? null, JSON.stringify(a.target_audience ?? ['todos']), a.is_highlighted ? 1 : 0, a.is_cancelled ? 1 : 0, a.sort_order ?? 0]
        );
      }

      for (const t of transports) {
        await tx.runAsync(
          'INSERT INTO transports (id, event_date, departure_time, arrival_time_est, origin_venue_id, destination_venue_id, origin_description, transport_type, capacity, notes, is_cancelled) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [t.id, t.event_date, t.departure_time, t.arrival_time_est ?? null, t.origin_venue_id ?? null, t.destination_venue_id ?? null, t.origin_description ?? null, t.transport_type ?? 'bus', t.capacity ?? null, t.notes ?? null, t.is_cancelled ? 1 : 0]
        );
      }

      for (const f of faq) {
        await tx.runAsync(
          'INSERT INTO faq (id, question, answer, category, keywords, priority, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [f.id, f.question, f.answer, f.category, JSON.stringify(f.keywords ?? []), f.priority ?? 0, f.is_active === false ? 0 : 1]
        );
      }

      await tx.runAsync(
        'INSERT OR REPLACE INTO sync_meta (table_name, last_synced_at) VALUES (?, ?)',
        ['remote_sync', at]
      );
    });

    return {
      status: 'ok',
      counts: { venues: venues.length, activities: activities.length, transports: transports.length, faq: faq.length },
      at,
    };
  } catch (e) {
    return { status: 'error', reason: e instanceof Error ? e.message : String(e) };
  }
}

/** Fecha ISO de la ultima sincronizacion exitosa con la nube, o null. */
export async function getLastSyncedAt(): Promise<string | null> {
  try {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ last_synced_at: string }>(
      "SELECT last_synced_at FROM sync_meta WHERE table_name = 'remote_sync'"
    );
    return row?.last_synced_at ?? null;
  } catch {
    return null;
  }
}
