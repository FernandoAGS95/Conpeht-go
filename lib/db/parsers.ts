import type { Activity, Venue, Transport, FAQ } from '@/types';

export function parseVenueRow(row: Record<string, unknown>): Venue {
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

export function parseActivityRow(row: Record<string, unknown>): Activity {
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

export function parseTransportRow(row: Record<string, unknown>): Transport {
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

export function parseFAQRow(row: Record<string, unknown>): FAQ {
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
