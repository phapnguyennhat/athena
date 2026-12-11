import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY = 'athena.reminder';
const DAYS = 7; // shortcut: only the next 7 evenings are queued; opening the app re-queues them.

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

export type ReminderSettings = { enabled: boolean; hour: number; minute: number };
export const DEFAULT_REMINDER: ReminderSettings = { enabled: true, hour: 20, minute: 0 };

export async function getReminderSettings(): Promise<ReminderSettings> {
  if (Platform.OS === 'web') return DEFAULT_REMINDER;
  try {
    return { ...DEFAULT_REMINDER, ...JSON.parse((await SecureStore.getItemAsync(KEY)) ?? '{}') };
  } catch {
    return DEFAULT_REMINDER;
  }
}

export const saveReminderSettings = (s: ReminderSettings) => SecureStore.setItemAsync(KEY, JSON.stringify(s));

// One at a time: two overlapping syncs (or a sign-out during one) would otherwise leave stale reminders queued.
let queue: Promise<unknown> = Promise.resolve();
function enqueue<T>(task: () => Promise<T>) {
  const next = queue.then(task, task);
  queue = next;
  return next;
}

type Streak = { current: number; learnedToday: boolean };

/**
 * Re-queues the daily reminders: none for today once the learner has studied, never for a time already past.
 * Resolves to false only when reminders are on but notifications are not allowed.
 */
export const syncStreakReminder = (streak: Streak) => enqueue(() => schedule(streak));

async function schedule(streak: Streak) {
  if (Platform.OS === 'web') return true;
  try {
    const { enabled, hour, minute } = await getReminderSettings();
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!enabled) return true;
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('streak', {
        name: 'Nhắc học mỗi ngày',
        importance: AndroidImportance.DEFAULT,
      });
    }
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') ({ status } = await Notifications.requestPermissionsAsync());
    if (status !== 'granted') return false;
    const body =
      streak.current > 0
        ? `Chuỗi ${streak.current} ngày đang chờ bạn. Học một bài để giữ nhé!`
        : 'Học một bài hôm nay để bắt đầu chuỗi mới nhé!';
    const now = new Date();
    for (let i = 0; i < DAYS; i++) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, hour, minute);
      if (date <= now || (i === 0 && streak.learnedToday)) continue;
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Athena', body },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: 'streak' },
      });
    }
  } catch {
    // Reminders are a nicety: never break the screen that triggered the sync.
  }
  return true;
}

export const cancelStreakReminder = () => enqueue(() => Notifications.cancelAllScheduledNotificationsAsync()).catch(() => {});
