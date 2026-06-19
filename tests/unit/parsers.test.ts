import { parseVenueRow, parseActivityRow, parseTransportRow, parseFAQRow } from '@/lib/db/parsers';

describe('parseVenueRow', () => {
  it('parsea una fila de venue correctamente', () => {
    const row = {
      id: 'venue-1',
      name: 'Teatro del Lago',
      short_name: 'Teatro',
      city: 'Frutillar',
      address: 'Av. Philippi 1000',
      description: 'Centro cultural',
      latitude: -41.12,
      longitude: -73.06,
      image_url: null,
      color: '#2563EB',
      google_maps_url: 'https://maps.google.com/...',
      services: JSON.stringify({ wifi: true, parking: true }),
    };

    const venue = parseVenueRow(row);
    expect(venue.id).toBe('venue-1');
    expect(venue.name).toBe('Teatro del Lago');
    expect(venue.city).toBe('Frutillar');
    expect(venue.latitude).toBe(-41.12);
    expect(venue.services).toEqual({ wifi: true, parking: true });
  });

  it('maneja services null', () => {
    const row = {
      id: 'v1', name: 'Test', short_name: 'T', city: 'C',
      address: 'A', description: null, latitude: 0, longitude: 0,
      image_url: null, color: '#000', google_maps_url: null, services: null,
    };
    const venue = parseVenueRow(row);
    expect(venue.services).toBeUndefined();
  });
});

describe('parseActivityRow', () => {
  it('parsea actividad con venue asociada', () => {
    const row = {
      id: 'act-1-1',
      day_number: 1,
      event_date: '2026-10-19',
      start_time: '09:00',
      end_time: '10:30',
      title: 'Ceremonia Inaugural',
      description: 'Apertura oficial',
      activity_type: 'ceremonia',
      venue_id: 'venue-1',
      sub_location: 'Sala principal',
      target_audience: '["todos"]',
      is_highlighted: 1,
      is_cancelled: 0,
      sort_order: 1,
      venue_name: 'Teatro del Lago',
      venue_short_name: 'Teatro',
      venue_city: 'Frutillar',
      venue_color: '#2563EB',
    };

    const activity = parseActivityRow(row);
    expect(activity.id).toBe('act-1-1');
    expect(activity.title).toBe('Ceremonia Inaugural');
    expect(activity.target_audience).toEqual(['todos']);
    expect(activity.is_highlighted).toBe(true);
    expect(activity.is_cancelled).toBe(false);
    expect(activity.venue?.short_name).toBe('Teatro');
    expect(activity.venue?.color).toBe('#2563EB');
  });

  it('parsea actividad sin venue', () => {
    const row = {
      id: 'act-4-1',
      day_number: 4,
      event_date: '2026-10-22',
      start_time: '08:00',
      end_time: null,
      title: 'Tour Regional',
      description: null,
      activity_type: 'tour',
      venue_id: null,
      sub_location: null,
      target_audience: '["estudiante","docente"]',
      is_highlighted: 0,
      is_cancelled: 0,
      sort_order: 1,
      venue_name: null,
      venue_short_name: null,
      venue_city: null,
      venue_color: null,
    };

    const activity = parseActivityRow(row);
    expect(activity.venue).toBeUndefined();
    expect(activity.target_audience).toEqual(['estudiante', 'docente']);
    expect(activity.is_highlighted).toBe(false);
  });
});

describe('parseTransportRow', () => {
  it('parsea fila de transporte', () => {
    const row = {
      id: 'transport-0',
      event_date: '2026-10-19',
      departure_time: '06:30',
      arrival_time_est: '07:00',
      origin_venue_id: 'venue-2',
      destination_venue_id: 'venue-1',
      origin_description: 'Lobby Hotel Dreams',
      transport_type: 'bus',
      capacity: 45,
      notes: 'Salida puntual',
      is_cancelled: 0,
    };

    const transport = parseTransportRow(row);
    expect(transport.departure_time).toBe('06:30');
    expect(transport.transport_type).toBe('bus');
    expect(transport.capacity).toBe(45);
    expect(transport.is_cancelled).toBe(false);
  });
});

describe('parseFAQRow', () => {
  it('parsea FAQ con keywords como JSON array', () => {
    const row = {
      id: 'faq-0',
      question: '¿Qué es CONPEHT?',
      answer: 'Es el congreso internacional...',
      category: 'general',
      keywords: '["conpeht","congreso","que es"]',
      priority: 10,
      is_active: 1,
    };

    const faq = parseFAQRow(row);
    expect(faq.keywords).toEqual(['conpeht', 'congreso', 'que es']);
    expect(faq.priority).toBe(10);
    expect(faq.is_active).toBe(true);
  });

  it('parsea FAQ inactivo', () => {
    const row = {
      id: 'faq-99',
      question: 'Obsoleta',
      answer: '...',
      category: 'general',
      keywords: '[]',
      priority: 0,
      is_active: 0,
    };

    const faq = parseFAQRow(row);
    expect(faq.is_active).toBe(false);
    expect(faq.keywords).toEqual([]);
  });
});
