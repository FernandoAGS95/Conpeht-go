import { create } from 'zustand';
import { addToAgenda, removeFromAgenda, getUserAgendaIds } from '@/lib/database';

interface AgendaState {
  agendaIds: string[];
  isLoading: boolean;
  loadAgenda: () => Promise<void>;
  toggleActivity: (activityId: string) => Promise<void>;
  isInAgenda: (activityId: string) => boolean;
}

export const useAgendaStore = create<AgendaState>((set, get) => ({
  agendaIds: [],
  isLoading: false,

  loadAgenda: async () => {
    set({ isLoading: true });
    const ids = await getUserAgendaIds();
    set({ agendaIds: ids, isLoading: false });
  },

  toggleActivity: async (activityId: string) => {
    const { agendaIds } = get();
    if (agendaIds.includes(activityId)) {
      await removeFromAgenda(activityId);
      set({ agendaIds: agendaIds.filter(id => id !== activityId) });
    } else {
      await addToAgenda(activityId);
      set({ agendaIds: [...agendaIds, activityId] });
    }
  },

  isInAgenda: (activityId: string) => {
    return get().agendaIds.includes(activityId);
  },
}));
