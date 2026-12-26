import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const CHANNEL_ID = 'dosyn-med-alarms';
const ALARM_ID_BASE = 10000;

let channelReady = false;

function isNative() {
  return Capacitor.isNativePlatform();
}

function stableId(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return ALARM_ID_BASE + Math.abs(hash % 80000);
}

export async function ensureNotificationChannel() {
  if (!isNative() || channelReady) return;
  try {
    await LocalNotifications.createChannel({
      id: CHANNEL_ID,
      name: 'Dosyn Medication Alarms',
      description: 'Exact daily medication reminders with sound and vibration',
      importance: 5, // IMPORTANCE_HIGH (heads-up popup + sound)
      visibility: 1, // VISIBILITY_PUBLIC (visible on lock screen)
      vibration: true,
      lights: true,
      lightColor: '#059669',
    });
    channelReady = true;
  } catch (err) {
    console.warn('Could not create notification channel:', err);
  }
}

export async function requestAlarmPermission() {
  if (!isNative()) {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try { await Notification.requestPermission(); } catch { /* ignore */ }
    }
    return false;
  }
  try {
    await ensureNotificationChannel();
    const status = await LocalNotifications.checkPermissions();
    if (status.display !== 'granted') {
      const req = await LocalNotifications.requestPermissions();
      return req.display === 'granted';
    }
    return true;
  } catch (err) {
    console.warn('Notification permission request failed:', err);
    return false;
  }
}

/**
 * Cancels previously scheduled Dosyn alarms and registers exact daily repeating
 * native Android notifications for every enabled medicine time slot.
 * These fire via AlarmManager even when the app is closed from recents.
 */
export async function syncMedicineAlarms(medicines = []) {
  if (!isNative()) return;
  try {
    const granted = await requestAlarmPermission();
    if (!granted) return;

    // Clear existing scheduled alarms so edits/deletes stay in sync
    const pending = await LocalNotifications.getPending();
    if (pending?.notifications?.length > 0) {
      await LocalNotifications.cancel({
        notifications: pending.notifications.map((n) => ({ id: n.id })),
      });
    }

    const toSchedule = [];
    for (const med of medicines) {
      if (med.reminderEnabled === false) continue;
      const times = Array.isArray(med.times) && med.times.length > 0 ? med.times : [];
      for (const timeStr of times) {
        const parts = String(timeStr).split(':');
        const hour = parseInt(parts[0], 10);
        const minute = parseInt(parts[1], 10);
        if (!Number.isFinite(hour) || !Number.isFinite(minute)) continue;

        toSchedule.push({
          id: stableId(`${med.id}:${timeStr}`),
          title: `Time to take ${med.name} (${med.dosage})`,
          body: med.instructions
            ? `${med.instructions} • Scheduled for ${timeStr}`
            : `Scheduled medication reminder for ${timeStr}`,
          channelId: CHANNEL_ID,
          schedule: {
            on: { hour, minute },
            repeats: true,
            allowWhileIdle: true,
          },
          extra: {
            medicineId: med.id,
            time: timeStr,
          },
        });
      }
    }

    if (toSchedule.length > 0) {
      await LocalNotifications.schedule({ notifications: toSchedule });
    }
  } catch (err) {
    console.warn('Failed to sync medicine alarms:', err);
  }
}

/**
 * Fires a test alarm notification 5 seconds from now so the user can verify sound & popup immediately.
 */
export async function scheduleTestAlarm() {
  if (!isNative()) {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      setTimeout(() => {
        new Notification('Dosyn Test Alarm', { body: 'Your medication reminders are working!' });
      }, 5000);
      return { ok: true, mode: 'web' };
    }
    return { ok: false, message: 'Please allow notifications in your browser.' };
  }
  try {
    const granted = await requestAlarmPermission();
    if (!granted) {
      return { ok: false, message: 'Notification permission denied. Please enable it in Android Settings → Apps → Dosyn → Notifications.' };
    }
    await ensureNotificationChannel();
    await LocalNotifications.schedule({
      notifications: [
        {
          id: 99999,
          title: 'Dosyn Test Alarm',
          body: 'Sound & lock-screen medication reminders are active!',
          channelId: CHANNEL_ID,
          schedule: {
            at: new Date(Date.now() + 5000),
            allowWhileIdle: true,
          },
        },
      ],
    });
    return { ok: true, mode: 'native' };
  } catch (err) {
    return { ok: false, message: err?.message || 'Could not schedule test alarm.' };
  }
}
