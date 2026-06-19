// =====================================================================
// Alertas LOCALES del celular (sin servidor, sin email).
// Programa recordatorios on-device antes de cada actividad que el
// usuario agenda. Funciona offline; no requiere push token ni backend.
// =====================================================================
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { Activity } from '@/types';
import { REMINDER_DEFAULT_MINUTES } from '@/lib/constants';

// Cómo se muestra una notificación con la app abierta.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const CHANNEL_ID = 'reminders';

/** Pide permiso de notificaciones (y crea el canal en Android). Idempotente. */
export async function ensureNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Recordatorios de actividades',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    });
  }
  const { status } = await Notifications.getPermissionsAsync();
  if (status === 'granted') return true;
  const { status: asked } = await Notifications.requestPermissionsAsync();
  return asked === 'granted';
}

/** Combina event_date (YYYY-MM-DD) + start_time (HH:MM[:SS]) en un Date local. */
function activityStartDate(activity: Activity): Date | null {
  if (!activity.event_date || !activity.start_time) return null;
  const time = activity.start_time.length === 5 ? `${activity.start_time}:00` : activity.start_time;
  const d = new Date(`${activity.event_date}T${time}`);
  return isNaN(d.getTime()) ? null : d;
}

// Identificador determinista por actividad -> programar/cancelar sin mapas.
const reminderId = (activityId: string) => `reminder-${activityId}`;

/**
 * Programa un recordatorio N minutos antes del inicio de la actividad.
 * Devuelve false si la actividad ya pasó (no agenda nada en el pasado).
 */
export async function scheduleActivityReminder(
  activity: Activity,
  reminderMinutes: number = REMINDER_DEFAULT_MINUTES,
): Promise<boolean> {
  const start = activityStartDate(activity);
  if (!start) return false;

  const fireAt = new Date(start.getTime() - reminderMinutes * 60_000);
  if (fireAt.getTime() <= Date.now() + 5_000) return false; // ya pasó o demasiado cerca

  await Notifications.scheduleNotificationAsync({
    identifier: reminderId(activity.id),
    content: {
      title: '⏰ Tu actividad empieza pronto',
      body: `${activity.title} · ${activity.start_time.slice(0, 5)}`,
      data: { activityId: activity.id },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: fireAt,
      channelId: CHANNEL_ID,
    },
  });
  return true;
}

/** Cancela el recordatorio de una actividad (al quitarla de la agenda). */
export async function cancelActivityReminder(activityId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(reminderId(activityId)).catch(() => {});
}

/** Cancela todos los recordatorios programados. */
export async function cancelAllReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
