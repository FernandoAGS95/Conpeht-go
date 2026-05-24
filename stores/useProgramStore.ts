import { create } from 'zustand';
import type { Activity, Venue } from '@/types';

interface ProgramState {
  selectedDay: number;
  filterByRole: boolean;
  activities: Activity[];
  venues: Venue[];
  isLoading: boolean;
  setSelectedDay: (day: number) => void;
  setFilterByRole: (filter: boolean) => void;
  setActivities: (activities: Activity[]) => void;
  setVenues: (venues: Venue[]) => void;
  setIsLoading: (loading: boolean) => void;
}

export const useProgramStore = create<ProgramState>((set) => ({
  selectedDay: 1,
  filterByRole: true,
  activities: [],
  venues: [],
  isLoading: false,
  setSelectedDay: (day) => set({ selectedDay: day }),
  setFilterByRole: (filter) => set({ filterByRole: filter }),
  setActivities: (activities) => set({ activities }),
  setVenues: (venues) => set({ venues }),
  setIsLoading: (loading) => set({ isLoading: loading }),
}));
