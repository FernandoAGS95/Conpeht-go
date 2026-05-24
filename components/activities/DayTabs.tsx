import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { COLORS, CONGRESS } from '@/lib/constants';

interface DayTabsProps {
  selectedDay: number;
  onSelectDay: (day: number) => void;
}

export function DayTabs({ selectedDay, onSelectDay }: DayTabsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {CONGRESS.days.map((day) => {
        const isSelected = day.number === selectedDay;
        return (
          <Pressable
            key={day.number}
            style={[styles.tab, isSelected && styles.tabSelected]}
            onPress={() => onSelectDay(day.number)}
          >
            <Text style={[styles.tabLabel, isSelected && styles.tabLabelSelected]}>
              {day.label}
            </Text>
            <Text style={[styles.tabCity, isSelected && styles.tabCitySelected]}>
              {day.city}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    minWidth: 72,
  },
  tabSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  tabLabelSelected: {
    color: '#FFFFFF',
  },
  tabCity: {
    fontSize: 11,
    color: COLORS.textLight,
    marginTop: 2,
  },
  tabCitySelected: {
    color: '#FFFFFFCC',
  },
});
