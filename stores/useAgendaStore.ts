import { create } from 'zustand';
import { addToAgenda, removeFromAgenda, getUserAgendaIds } from '@/lib/database';
import {
  ensureNotificationPermissions,
  scheduleActivityReminder,
  cancelActivityReminder,
} from '@/lib/notifications';
import type { Activity } from '@/types';

interface AgendaState {
  agendaIds: string[];
  isLoading: boolean;
  loadAgenda: () => Promise<void>;
  toggleActivity: (activityId: string, activity?: Activity) => Promise<void>;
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

  toggleActivity: async (activityId: string, activity?: Activity) => {
    const { agendaIds } = get();
    if (agendaIds.includes(activityId)) {
      await removeFromAgenda(activityId);
      await cancelActivityReminder(activityId);
      set({ agendaIds: agendaIds.filter(id => id !== activityId) });
    } else {
      await addToAgenda(activityId);
      set({ agendaIds: [...agendaIds, activityId] });
      // Agendar = querer un recordatorio. Pide permiso y programa la alerta local.
      if (activity) {
        const granted = await ensureNotificationPermissions();
        if (granted) await scheduleActivityReminder(activity);
      }
    }
  },

  isInAgenda: (activityId: string) => {
    return get().agendaIds.includes(activityId);
  },
}));
