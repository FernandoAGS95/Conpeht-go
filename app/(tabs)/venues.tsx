import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Linking, Platform } from 'react-native';
import { MapPin, Navigation, Clock } from 'lucide-react-native';
import { COLORS } from '@/lib/constants';
import { getVenues } from '@/lib/database';
import type { Venue } from '@/types';

const DISTANCES = [
  { from: 'Frutillar', to: 'Puerto Varas', km: '~30 km', time: '~30 min' },
  { from: 'Puerto Varas', to: 'Puerto Montt', km: '~20 km', time: '~25 min' },
  { from: 'Frutillar', to: 'Puerto Montt', km: '~50 km', time: '~50 min' },
];

export default function VenuesScreen() {
  const [venues, setVenues] = useState<Venue[]>([]);

  useEffect(() => {
    loadVenues();
  }, []);

  async function loadVenues() {
    const data = await getVenues();
    setVenues(data);
  }

  function openMaps(venue: Venue) {
    const url = Platform.select({
      ios: `maps:0,0?q=${venue.latitude},${venue.longitude}(${venue.name})`,
      android: `geo:${venue.latitude},${venue.longitude}?q=${venue.latitude},${venue.longitude}(${venue.name})`,
    });
    if (url) Linking.openURL(url);
  }

  const dayLabels: Record<string, string> = {
    'Frutillar': 'Lunes 19',
    'Puerto Varas': 'Martes 20 y Viernes 23',
    'Puerto Montt': 'Miércoles 21',
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.screenTitle}>Sedes del congreso</Text>
      <Text style={styles.screenSubtitle}>3 ciudades de la Región de Los Lagos</Text>

      {venues.map((venue) => (
        <View key={venue.id} style={styles.venueCard}>
          <View style={[styles.venueHeader, { backgroundColor: venue.color }]}>
            <MapPin size={20} color="#FFF" />
            <View style={styles.venueHeaderText}>
              <Text style={styles.venueName}>{venue.name}</Text>
              <Text style={styles.venueCity}>{venue.city}</Text>
            </View>
          </View>

          <View style={styles.venueBody}>
            {venue.description && (
              <Text style={styles.venueDescription}>{venue.description}</Text>
            )}

            <View style={styles.venueInfo}>
              <Text style={styles.venueAddress}>{venue.address}</Text>
              <Text style={styles.venueDays}>{dayLabels[venue.city] || ''}</Text>
            </View>

            <Pressable
              style={({ pressed }) => [styles.directionsButton, pressed && { opacity: 0.8 }]}
              onPress={() => openMaps(venue)}
            >
              <Navigation size={16} color={COLORS.primary} />
              <Text style={styles.directionsText}>Cómo llegar</Text>
            </Pressable>
          </View>
        </View>
      ))}

      <View style={styles.distancesSection}>
        <Text style={styles.distancesTitle}>Distancias entre sedes</Text>
        {DISTANCES.map((d, i) => (
          <View key={i} style={styles.distanceRow}>
            <Text style={styles.distanceRoute}>{d.from} → {d.to}</Text>
            <View style={styles.distanceValues}>
              <Text style={styles.distanceKm}>{d.km}</Text>
              <View style={styles.distanceTimeBox}>
                <Clock size={12} color={COLORS.textLight} />
                <Text style={styles.distanceTime}>{d.time}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
  },
  screenSubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 16,
  },
  venueCard: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  venueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  venueHeaderText: {
    flex: 1,
  },
  venueName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  venueCity: {
    fontSize: 13,
    color: '#FFFFFFCC',
  },
  venueBody: {
    padding: 16,
  },
  venueDescription: {
    fontSize: 13,
    color: COLORS.textLight,
    lineHeight: 18,
    marginBottom: 12,
  },
  venueInfo: {
    marginBottom: 12,
  },
  venueAddress: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  venueDays: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    marginTop: 4,
  },
  directionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: COLORS.primary + '10',
    alignSelf: 'flex-start',
  },
  directionsText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  distancesSection: {
    marginTop: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
  },
  distancesTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
  },
  distanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  distanceRoute: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
  },
  distanceValues: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  distanceKm: {
    fontSize: 13,
    color: COLORS.textLight,
    fontWeight: '500',
  },
  distanceTimeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  distanceTime: {
    fontSize: 13,
    color: COLORS.textLight,
  },
});
