import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

// New channel ID ensures Android registers our loud custom alarm sound even after an app update
const CHANNEL_ID = 'dosyn-alarm-ring-v2';
const ACTION_TYPE_ID = 'DOSYN_ALARM_ACTIONS';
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
      name: 'Dosyn Urgent Medication Alarms',
      description: 'Loud ringing alarm alerts with vibration for scheduled doses',
      importance: 5, // IMPORTANCE_HIGH (heads-up popup + sound)
      visibility: 1, // VISIBILITY_PUBLIC (lock screen)
      sound: 'dosyn_alarm.wav',
      vibration: true,
      lights: true,
      lightColor: '#059669',
    });

    await LocalNotifications.registerActionTypes({
      types: [
        {
          id: ACTION_TYPE_ID,
          actions: [
            { id: 'taken', title: 'Mark Taken' },
            { id: 'snooze', title: 'Snooze 10m' },
          ],
        },
      ],
    });

    channelReady = true;
  } catch (err) {
    console.warn('Could not configure alarm channel:', err);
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

export async function syncMedicineAlarms(medicines = []) {
  if (!isNative()) return;
  try {
    const granted = await requestAlarmPermission();
    if (!granted) return;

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
      const days = Array.isArray(med.daysOfWeek) && med.daysOfWeek.length > 0
        ? med.daysOfWeek
        : [0, 1, 2, 3, 4, 5, 6];
      const isEveryDay = days.length >= 7;

      for (const timeStr of times) {
        const parts = String(timeStr).split(':');
        const hour = parseInt(parts[0], 10);
        const minute = parseInt(parts[1], 10);
        if (!Number.isFinite(hour) || !Number.isFinite(minute)) continue;

        if (isEveryDay) {
          toSchedule.push({
            id: stableId(`${med.id}:${timeStr}:all`),
            title: `ALARM: Take ${med.name} (${med.dosage})`,
            body: med.instructions
              ? `${med.instructions} • Scheduled for ${timeStr}`
              : `It is ${timeStr}. Please take your scheduled medication now.`,
            channelId: CHANNEL_ID,
            actionTypeId: ACTION_TYPE_ID,
            sound: 'dosyn_alarm.wav',
            ongoing: true,
            autoCancel: false,
            schedule: {
              on: { hour, minute },
              repeats: true,
              allowWhileIdle: true,
            },
            extra: { medicineId: med.id, time: timeStr },
          });
        } else {
          // Capacitor weekday: 1 = Sunday, 2 = Monday, ..., 7 = Saturday
          for (const dayIdx of days) {
            toSchedule.push({
              id: stableId(`${med.id}:${timeStr}:d${dayIdx}`),
              title: `ALARM: Take ${med.name} (${med.dosage})`,
              body: med.instructions
                ? `${med.instructions} • Scheduled for ${timeStr}`
                : `It is ${timeStr}. Please take your scheduled medication now.`,
              channelId: CHANNEL_ID,
              actionTypeId: ACTION_TYPE_ID,
              sound: 'dosyn_alarm.wav',
              ongoing: true,
              autoCancel: false,
              schedule: {
                on: { weekday: dayIdx + 1, hour, minute },
                repeats: true,
                allowWhileIdle: true,
              },
              extra: { medicineId: med.id, time: timeStr, day: dayIdx },
            });
          }
        }
      }
    }

    if (toSchedule.length > 0) {
      await LocalNotifications.schedule({ notifications: toSchedule });
    }
  } catch (err) {
    console.warn('Failed to sync medicine alarms:', err);
  }
}

export async function scheduleTestAlarm() {
  if (!isNative()) {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      setTimeout(() => {
        new Notification('ALARM: Dosyn Test', { body: 'Your medication alarm is working!' });
      }, 5000);
      return { ok: true, mode: 'web' };
    }
    return { ok: false, message: 'Please allow notifications in your browser.' };
  }
  try {
    const granted = await requestAlarmPermission();
    if (!granted) {
      return { ok: false, message: 'Alarm permission denied. Enable it in Settings → Apps → Dosyn → Notifications.' };
    }
    await ensureNotificationChannel();
    await LocalNotifications.schedule({
      notifications: [
        {
          id: 99999,
          title: 'ALARM: Dosyn Medication Reminder',
          body: 'Loud alarm sound, vibration & lock-screen alert are active!',
          channelId: CHANNEL_ID,
          actionTypeId: ACTION_TYPE_ID,
          sound: 'dosyn_alarm.wav',
          ongoing: true,
          autoCancel: false,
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

/**
 * Fires an immediate low-stock refill alert notification on Android when stock hits <= refillThreshold.
 */
export async function sendRefillAlert(med) {
  if (!med || !isNative()) return;
  try {
    const granted = await requestAlarmPermission();
    if (!granted) return;
    await ensureNotificationChannel();
    const qty = Number(med.quantity ?? 0);
    await LocalNotifications.schedule({
      notifications: [
        {
          id: stableId(`refill:${med.id}`),
          title: `Refill Alert: ${med.name} (${med.dosage})`,
          body:
            qty === 0
              ? `Out of stock! Please refill ${med.name} immediately.`
              : `Only ${qty} dose${qty === 1 ? '' : 's'} remaining. Consider refilling soon.`,
          channelId: CHANNEL_ID,
          sound: 'dosyn_alarm.wav',
          schedule: {
            at: new Date(Date.now() + 800),
            allowWhileIdle: true,
          },
        },
      ],
    });
  } catch (err) {
    console.warn('Could not send refill alert:', err);
  }
}
