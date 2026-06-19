import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Star } from 'lucide-react-native';
import { COLORS } from '@/lib/constants';
import type { Activity } from '@/types';
import { useAgendaStore } from '@/stores/useAgendaStore';

interface ActivityCardProps {
  activity: Activity;
  onPress?: () => void;
}

export function ActivityCard({ activity, onPress }: ActivityCardProps) {
  const { isInAgenda, toggleActivity } = useAgendaStore();
  const inAgenda = isInAgenda(activity.id);
  const venueColor = activity.venue?.color || COLORS.primary;
  const typeColor = COLORS.activityTypes[activity.activity_type] || COLORS.textLight;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={onPress}
    >
      <View style={[styles.timeStripe, { backgroundColor: venueColor }]} />

      <View style={styles.timeColumn}>
        <Text style={styles.time}>{activity.start_time}</Text>
        {activity.end_time && (
          <Text style={styles.timeEnd}>{activity.end_time}</Text>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={2}>{activity.title}</Text>
          {activity.is_highlighted && (
            <View style={[styles.highlightDot, { backgroundColor: typeColor }]} />
          )}
        </View>

        <View style={styles.metaRow}>
          {activity.venue && (
            <View style={[styles.badge, { backgroundColor: venueColor + '15' }]}>
              <Text style={[styles.badgeText, { color: venueColor }]}>
                {activity.venue.short_name}
              </Text>
            </View>
          )}
          <View style={[styles.badge, { backgroundColor: typeColor + '15' }]}>
            <Text style={[styles.badgeText, { color: typeColor }]}>
              {activity.activity_type}
            </Text>
          </View>
          {!activity.target_audience.includes('todos') && (
            <View style={[styles.badge, { backgroundColor: COLORS.accent + '15' }]}>
              <Text style={[styles.badgeText, { color: COLORS.accent }]}>
                {activity.target_audience.join(', ')}
              </Text>
            </View>
          )}
        </View>
      </View>

      <Pressable
        style={styles.starButton}
        onPress={() => toggleActivity(activity.id, activity)}
        hitSlop={8}
      >
        <Star
          size={20}
          color={inAgenda ? COLORS.accent : COLORS.textMuted}
          fill={inAgenda ? COLORS.accent : 'transparent'}
        />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 4,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
    shadowOpacity: 0.1,
    elevation: 3,
  },
  timeStripe: {
    width: 4,
  },
  timeColumn: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 56,
  },
  time: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    fontVariant: ['tabular-nums'],
  },
  timeEnd: {
    fontSize: 12,
    color: COLORS.textLight,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  content: {
    flex: 1,
    paddingVertical: 12,
    paddingRight: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  highlightDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
    flexWrap: 'wrap',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  starButton: {
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
});
