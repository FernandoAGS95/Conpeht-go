import { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Calendar, MapPin, Bus, MessageCircle } from 'lucide-react-native';
import { COLORS, CONGRESS } from '@/lib/constants';
import { useAuthStore } from '@/stores/useAuthStore';
import { getActivitiesByDayAndRole, seedFromJSON, getDatabase } from '@/lib/database';
import { syncFromSupabase } from '@/lib/sync';
import { ActivityCard } from '@/components/activities/ActivityCard';
import seedData from '@/assets/data/seed.json';
import type { Activity } from '@/types';

export default function HomeScreen() {
  const router = useRouter();
  const { userRole, isOnboarded } = useAuthStore();
  const [nextActivities, setNextActivities] = useState<Activity[]>([]);
  const [isSeeded, setIsSeeded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!isOnboarded) {
      router.replace('/onboarding');
    }
  }, [isOnboarded]);

  useEffect(() => {
    initData();
  }, []);

  useEffect(() => {
    if (isSeeded && userRole) {
      loadNextActivities();
    }
  }, [isSeeded, userRole]);

  async function initData() {
    try {
      const db = await getDatabase();
      const check = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM activities');
      if (!check || check.count === 0) {
        await seedFromJSON(seedData as any);
      }
      setIsSeeded(true);
      // Sync con la nube en segundo plano (no bloquea el arranque offline).
      syncFromSupabase().then((r) => {
        if (r.status === 'ok') loadNextActivities();
      });
    } catch (e) {
      console.error('Error initializing data:', e);
    }
  }

  async function loadNextActivities() {
    if (!userRole) return;
    const activities = await getActivitiesByDayAndRole(1, userRole);
    setNextActivities(activities.slice(0, 3));
  }

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await syncFromSupabase();
    await loadNextActivities();
    setRefreshing(false);
  }, [userRole]);

  const daysUntilCongress = () => {
    const start = new Date(CONGRESS.startDate);
    const now = new Date();
    const diff = Math.ceil((start.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  const quickLinks = [
    { icon: Calendar, label: 'Programa', color: COLORS.primary, route: '/(tabs)/program' },
    { icon: MapPin, label: 'Sedes', color: COLORS.secondary, route: '/(tabs)/venues' },
    { icon: Bus, label: 'Traslados', color: COLORS.venues.puertoVaras, route: '/(tabs)/venues' },
    { icon: MessageCircle, label: 'Chat IA', color: COLORS.accent, route: '/(tabs)/chat' },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.heroCard}>
        <Text style={styles.heroSubtitle}>{CONGRESS.shortName}</Text>
        <Text style={styles.heroTitle}>{CONGRESS.theme}</Text>
        <Text style={styles.heroLocation}>{CONGRESS.region}, {CONGRESS.country}</Text>
        <View style={styles.countdownRow}>
          <View style={styles.countdownBox}>
            <Text style={styles.countdownNumber}>{daysUntilCongress()}</Text>
            <Text style={styles.countdownLabel}>días</Text>
          </View>
          <Text style={styles.countdownText}>para el congreso</Text>
        </View>
      </View>

      <View style={styles.quickLinksRow}>
        {quickLinks.map(({ icon: Icon, label, color, route }) => (
          <Pressable
            key={label}
            style={({ pressed }) => [styles.quickLink, pressed && { transform: [{ scale: 0.95 }] }]}
            onPress={() => router.push(route as any)}
          >
            <View style={[styles.quickLinkIcon, { backgroundColor: color + '15' }]}>
              <Icon size={22} color={color} />
            </View>
            <Text style={styles.quickLinkLabel}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Próximas actividades</Text>
        <Text style={styles.sectionSubtitle}>
          Lunes 19 - {userRole ? `Para ${userRole}s` : 'Programa general'}
        </Text>
        {nextActivities.length > 0 ? (
          nextActivities.map(activity => (
            <ActivityCard key={activity.id} activity={activity} />
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Cargando programa...</Text>
          </View>
        )}
        <Pressable
          style={styles.viewAllButton}
          onPress={() => router.push('/(tabs)/program')}
        >
          <Text style={styles.viewAllText}>Ver programa completo</Text>
        </Pressable>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>3 sedes, 5 días, 700 participantes</Text>
        <Text style={styles.infoText}>
          Frutillar - Puerto Varas - Puerto Montt
        </Text>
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
    paddingBottom: 24,
  },
  heroCard: {
    backgroundColor: COLORS.primary,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    padding: 24,
  },
  heroSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF99',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 4,
    lineHeight: 28,
  },
  heroLocation: {
    fontSize: 14,
    color: '#FFFFFFCC',
    marginTop: 8,
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    gap: 12,
  },
  countdownBox: {
    backgroundColor: '#FFFFFF20',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: 'center',
  },
  countdownNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  countdownLabel: {
    fontSize: 11,
    color: '#FFFFFFAA',
    textTransform: 'uppercase',
  },
  countdownText: {
    fontSize: 16,
    color: '#FFFFFFCC',
    fontWeight: '500',
  },
  quickLinksRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 20,
    gap: 10,
  },
  quickLink: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    paddingVertical: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  quickLinkIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  quickLinkLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    paddingHorizontal: 16,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: COLORS.textLight,
    paddingHorizontal: 16,
    marginBottom: 10,
    marginTop: 2,
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textLight,
    fontSize: 14,
  },
  viewAllButton: {
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: COLORS.primary + '10',
    alignItems: 'center',
  },
  viewAllText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  infoCard: {
    backgroundColor: COLORS.secondary + '10',
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  infoText: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 4,
  },
});
