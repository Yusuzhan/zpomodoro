import { useCallback } from 'react';
import { useSettingsStore } from '@/stores/useSettingsStore';

export function useNotification() {
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!('Notification' in window)) return false;
    if (Notification.permission === 'granted') return true;
    if (Notification.permission === 'denied') return false;
    const result = await Notification.requestPermission();
    return result === 'granted';
  }, []);

  const notify = useCallback(
    (title: string, body: string) => {
      if (!notificationsEnabled) return;
      if (!('Notification' in window)) return;
      if (Notification.permission !== 'granted') return;
      try {
        new Notification(title, { body, icon: '/pomodoro.svg' });
      } catch {
        // Some environments throw despite granted permission
      }
    },
    [notificationsEnabled],
  );

  return { requestPermission, notify, notificationsEnabled };
}