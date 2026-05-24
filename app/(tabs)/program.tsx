import { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, RefreshControl } from 'react-native';
import { Filter } from 'lucide-react-native';
import { COLORS } from '@/lib/constants';
import { useAuthStore } from '@/stores/useAuthStore';
import { useProgramStore } from '@/stores/useProgramStore';
import { useAgendaStore } from '@/stores/useAgendaStore';
import { getActivitiesByDay, getActivitiesByDayAndRole } from '@/lib/database';
import { ActivityCard } from '@/components/activities/ActivityCard';
import { DayTabs } from '@/components/activities/DayTabs';
import type { Activity } from '@/types';

export default function ProgramScreen() {
  const { userRole } = useAuthStore();
  const { selectedDay, filterByRole, setSelectedDay, setFilterByRole } = useProgramStore();
  const { loadAgenda } = useAgendaStore();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAgenda();
  }, []);

  useEffect(() => {
    loadActivities();
  }, [selectedDay, filterByRole, userRole]);

  async function loadActivities() {
    if (filterByRole && userRole) {
      const data = await getActivitiesByDayAndRole(selectedDay, userRole);
      setActivities(data);
    } else {
      const data = await getActivitiesByDay(selectedDay);
      setActivities(data);
    }
  }

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadActivities();
    setRefreshing(false);
  }, [selectedDay, filterByRole, userRole]);

  return (
    <View style={styles.container}>
      <DayTabs selectedDay={selectedDay} onSelectDay={setSelectedDay} />

      <View style={styles.filterRow}>
        <Pressable
          style={[styles.filterChip, filterByRole && styles.filterChipActive]}
          onPress={() => setFilterByRole(!filterByRole)}
        >
          <Filter size={14} color={filterByRole ? '#FFF' : COLORS.textLight} />
          <Text style={[styles.filterText, filterByRole && styles.filterTextActive]}>
            {filterByRole ? `Solo ${userRole}` : 'Todos los perfiles'}
          </Text>
        </Pressable>
        <Text style={styles.countText}>
          {activities.length} actividades
        </Text>
      </View>

      <FlatList
        data={activities}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ActivityCard activity={item} />}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Sin actividades</Text>
            <Text style={styles.emptyText}>
              No hay actividades programadas para este día
              {filterByRole ? ` para ${userRole}s` : ''}.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textLight,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  countText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  listContent: {
    paddingBottom: 24,
  },
  emptyState: {
    padding: 48,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 4,
  },
});
