import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const MANAGED_IDS = [101, 102, 103, 104, 105, 106, 107, 108];

// Device-local notification preferences. These deliberately live OUTSIDE the
// cloud-synced game save: a cloud apply/reload (or a second device) must never
// resurrect the permission prompt or undo this device's toggles.
export const NOTIF_PREFS_KEY = 'theseHands.notifPrefs.v1';

export function normalizeNotifPrefs(raw) {
  const o = raw && typeof raw === 'object' ? raw : {};
  const cats = o.cats && typeof o.cats === 'object' ? o.cats : {};
  return {
    v: 1,
    enabled: o.enabled === true,
    optIn: o.optIn === true,
    cats: {
      rewards: cats.rewards !== false,
      modes: cats.modes !== false,
      events: cats.events !== false,
    },
    promptShown: o.promptShown === true,
    promptDismissed: o.promptDismissed === true,
    permissionAsked: o.permissionAsked === true,
    permissionState: ['granted', 'denied', 'prompt'].includes(o.permissionState) ? o.permissionState : 'prompt',
    updatedAt: typeof o.updatedAt === 'number' ? o.updatedAt : 0,
  };
}

function defaultStorage() {
  try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch { return null; }
}

export function loadNotifPrefs(storage = defaultStorage()) {
  if (!storage) return null;
  try {
    const raw = storage.getItem(NOTIF_PREFS_KEY);
    if (!raw) return null;
    return normalizeNotifPrefs(JSON.parse(raw));
  } catch { return null; }
}

export function saveNotifPrefs(patch = {}, storage = defaultStorage()) {
  const cur = loadNotifPrefs(storage) || normalizeNotifPrefs(null);
  const next = normalizeNotifPrefs({ ...cur, ...patch, cats: { ...cur.cats, ...(patch.cats || {}) }, updatedAt: Date.now() });
  if (storage) {
    try { storage.setItem(NOTIF_PREFS_KEY, JSON.stringify(next)); } catch {}
  }
  return next;
}
const TEST_NOTIFICATION_ID = 199;

export const NOTIFICATION_CHANNELS = [
  {
    id: 'th_rewards',
    name: 'Chests & Rewards',
    description: 'Daily chest, quests, and offline coin stash alerts',
    importance: 4,
    visibility: 1,
    vibration: true,
  },
  {
    id: 'th_modes',
    name: 'Game Modes',
    description: 'Golden Blitz, Prize Fight, and Vault Arcade recharge alerts',
    importance: 3,
    visibility: 1,
    vibration: true,
  },
  {
    id: 'th_events',
    name: 'Events & Comebacks',
    description: 'Special events, daily challenges, and comeback reminders',
    importance: 3,
    visibility: 1,
    vibration: true,
  },
];

export function applyQuietHours(date) {
  const d = date instanceof Date ? new Date(date.getTime()) : new Date(date);
  if (Number.isNaN(d.getTime())) return d;
  const h = d.getHours();
  if (h >= 22) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 8, 30, 0, 0);
  }
  if (h < 8) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 8, 30, 0, 0);
  }
  return d;
}

// All reminders are hour-scale, so every payload sets
// isExactNotification:false — inexact alarms only, no
// SCHEDULE_EXACT_ALARM permission (stripped in AndroidManifest) and
// no exact-alarm settings prompt from the plugin.
function buildNotificationPayloads(state = {}, nowMs = Date.now()) {
  const list = [];
  const now = new Date(nowMs);
  const cats = Object.assign({ rewards: true, modes: true, events: true }, state.categories || {});

  // 101. Daily chest ready / evening streak-saver
  if (state.chestUnlocked && cats.rewards !== false) {
    let chestAt;
    let chestTitle = '🎁 Daily Chest Ready!';
    let chestBody = 'Claim your streak reward and keep your 7-day bonus alive.';
    if (state.chestClaimedToday) {
      chestAt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 0, 0);
    } else {
      const tonight = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 20, 0, 0);
      if (tonight.getTime() > nowMs + 60_000) {
        chestAt = tonight;
        chestTitle = '🎁 Save Your Daily Streak!';
        chestBody = 'Your Daily Chest is still waiting — claim it before midnight!';
      } else {
        chestAt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 0, 0);
      }
    }
    chestAt = applyQuietHours(chestAt);
    if (chestAt.getTime() > nowMs + 60_000) {
      list.push({
        id: 101,
        title: chestTitle,
        body: chestBody,
        channelId: 'th_rewards',
        extra: { target: 'chest' },
        isExactNotification: false,
        schedule: { at: chestAt },
      });
    }
  }

  // 102. Daily quests reset (09:30 AM local time — quiet-hours friendly)
  if (state.questsUnlocked && cats.rewards !== false) {
    const nextReset = applyQuietHours(
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 30, 0)
    );
    if (nextReset.getTime() > nowMs + 60_000) {
      list.push({
        id: 102,
        title: '📜 Fresh Daily Quests!',
        body: 'New daily quests are ready to earn coins & gems.',
        channelId: 'th_rewards',
        extra: { target: 'quests' },
        isExactNotification: false,
        schedule: { at: nextReset },
      });
    }
  }

  // 103-105. Mode charge full timers
  if (cats.modes !== false) {
    if ((state.blitzChargeAt || 0) > nowMs + 60_000) {
      const at = applyQuietHours(new Date(state.blitzChargeAt));
      if (at.getTime() > nowMs + 60_000) {
        list.push({
          id: 103,
          title: '⏱ Golden Blitz Ready!',
          body: 'Your Golden Blitz charge is recharged — slap for rewards!',
          channelId: 'th_modes',
          extra: { target: 'blitz' },
          isExactNotification: false,
          schedule: { at },
        });
      }
    }
    if ((state.prizeReadyAt || 0) > nowMs + 60_000) {
      const at = applyQuietHours(new Date(state.prizeReadyAt));
      if (at.getTime() > nowMs + 60_000) {
        list.push({
          id: 104,
          title: '🎰 Prize Fight Ready!',
          body: 'Prize Fight cooldown finished. Pick your contract and win big!',
          channelId: 'th_modes',
          extra: { target: 'prize' },
          isExactNotification: false,
          schedule: { at },
        });
      }
    }
    if ((state.plinkoReadyAt || 0) > nowMs + 60_000) {
      const at = applyQuietHours(new Date(state.plinkoReadyAt));
      if (at.getTime() > nowMs + 60_000) {
        list.push({
          id: 105,
          title: '🪙 Vault Arcade Ready!',
          body: 'Vault Arcade Ready! Plinko, Mines & Wheel are recharged — come win big!',
          channelId: 'th_modes',
          extra: { target: 'plinko' },
          isExactNotification: false,
          schedule: { at },
        });
      }
    }
  }

  // 106. Offline 8h cap reached — only for Offline Slap Miner owners without a full stash waiting
  if (cats.rewards !== false && state.offlineUnlocked && !state.offlineCapFull) {
    const capMs = Math.max(3600_000, (state.offlineCapSec || 28800) * 1000);
    const at = applyQuietHours(new Date(nowMs + capMs));
    if (at.getTime() > nowMs + 60_000) {
      list.push({
        id: 106,
        title: '💰 Offline Coins Maxed Out!',
        body: 'Your hands filled the 8-hour stash. Tap in to collect!',
        channelId: 'th_rewards',
        extra: { target: 'offline' },
        isExactNotification: false,
        schedule: { at },
      });
    }
  }

  // 107. Special Event / Daily Challenge reminder
  if (cats.events !== false) {
    const hasActiveEvent = (state.eventEndsAt || 0) > nowMs + 120_000;
    if (hasActiveEvent || state.dailyChallengeUnlocked) {
      let eventAt;
      let eventTitle;
      let eventBody;
      if (hasActiveEvent) {
        const remaining = state.eventEndsAt - nowMs;
        const rawTime = remaining > 6 * 3600_000
          ? state.eventEndsAt - 4 * 3600_000
          : nowMs + Math.floor(remaining * 0.5);
        eventAt = applyQuietHours(new Date(rawTime));
        eventTitle = '⚡ Special Event Ending Soon!';
        eventBody = 'Jump back in to claim your Special Event rewards before time runs out!';
      } else {
        eventAt = applyQuietHours(
          new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 11, 0, 0)
        );
        eventTitle = '🏆 Daily Challenge Ready!';
        eventBody = 'A fresh Daily Challenge modifier awaits — test your hands!';
      }
      if (eventAt.getTime() > nowMs + 60_000 && (!hasActiveEvent || eventAt.getTime() < state.eventEndsAt)) {
        list.push({
          id: 107,
          title: eventTitle,
          body: eventBody,
          channelId: 'th_events',
          extra: { target: hasActiveEvent ? 'event' : 'home' },
          isExactNotification: false,
        schedule: { at: eventAt },
        });
      }
    }

    // 108. 48h Comeback reminder
    if ((state.defeatedCount || 0) > 0) {
      const comebackAt = applyQuietHours(new Date(nowMs + 48 * 3600_000));
      if (comebackAt.getTime() > nowMs + 60_000) {
        list.push({
          id: 108,
          title: '🥊 Ready for Round Two?',
          body: 'Your hands are rested and ready! Jump back in for coins & bosses.',
          channelId: 'th_events',
          extra: { target: 'home' },
          isExactNotification: false,
          schedule: { at: comebackAt },
        });
      }
    }
  }

  return list;
}

export const NotificationService = {
  _channelsReady: false,
  _listenerHandle: null,
  _onAction: null,

  isNative() {
    return Capacitor.isNativePlatform();
  },

  async ensureChannels() {
    if (!this.isNative() || this._channelsReady) return;
    for (const ch of NOTIFICATION_CHANNELS) {
      try {
        await LocalNotifications.createChannel(ch);
      } catch {}
    }
    this._channelsReady = true;
  },

  async init(onAction) {
    if (typeof onAction === 'function') {
      this._onAction = onAction;
    }
    if (!this.isNative()) return false;
    await this.ensureChannels();
    if (!this._listenerHandle) {
      try {
        this._listenerHandle = await LocalNotifications.addListener(
          'localNotificationActionPerformed',
          (action) => {
            const target = action?.notification?.extra?.target || 'home';
            if (typeof this._onAction === 'function') {
              try {
                this._onAction(target, action);
              } catch {}
            }
          }
        );
      } catch {}
    }
    return true;
  },

  async hasPermission() {
    if (!this.isNative()) return false;
    try {
      const res = await LocalNotifications.checkPermissions();
      const granted = res?.display === 'granted';
      if (granted) saveNotifPrefs({ permissionState: 'granted' });
      return granted;
    } catch {
      return false;
    }
  },

  // Permission is requested ONLY on an explicit user action (settings toggle,
  // prompt "Yes", test button). Non-explicit callers (boot, resume, background
  // scheduling) get a silent check — the OS panel must never pop on reopen.
  async requestPermissionIfNeeded(opts = {}) {
    if (!this.isNative()) return false;
    try {
      const cur = await LocalNotifications.checkPermissions();
      if (cur?.display === 'granted') {
        saveNotifPrefs({ permissionState: 'granted' });
        await this.ensureChannels();
        return true;
      }
      if (!opts.explicit) return false;
      const req = await LocalNotifications.requestPermissions();
      const granted = req?.display === 'granted';
      saveNotifPrefs({
        permissionAsked: true,
        permissionState: granted ? 'granted' : 'denied',
        ...(granted ? {} : { enabled: false, optIn: false, promptDismissed: true }),
      });
      if (granted) await this.ensureChannels();
      return granted;
    } catch {
      return false;
    }
  },

  async cancelAllManaged() {
    if (!this.isNative()) return;
    try {
      await LocalNotifications.cancel({
        notifications: MANAGED_IDS.map((id) => ({ id })),
      });
    } catch {}
  },

  getScheduledPreview(state = {}, nowMs = Date.now()) {
    if (state && state.enabled === false) return [];
    return buildNotificationPayloads(state, nowMs)
      .slice()
      .sort((a, b) => a.schedule.at.getTime() - b.schedule.at.getTime())
      .map((p) => ({
        id: p.id,
        title: p.title,
        body: p.body,
        at: p.schedule.at,
        timestamp: p.schedule.at.getTime(),
        target: p.extra?.target || 'home',
        channelId: p.channelId || 'th_rewards',
      }));
  },

  async sendTestNotification() {
    if (!this.isNative()) {
      return { ok: true, webPreview: true };
    }
    try {
      const granted = await this.requestPermissionIfNeeded({ explicit: true });
      if (!granted) return { ok: false, reason: 'permission-denied' };
      await this.ensureChannels();
      const scheduledAt = Date.now() + 3000;
      await LocalNotifications.schedule({
        notifications: [
          {
            id: TEST_NOTIFICATION_ID,
            title: '🥊 Test Notification',
            body: 'Notifications are active for These Hands!',
            channelId: 'th_rewards',
            extra: { target: 'home' },
            isExactNotification: false,
            schedule: { at: new Date(scheduledAt) },
          },
        ],
      });
      return { ok: true, scheduledAt };
    } catch (err) {
      return { ok: false, reason: err?.message || 'schedule-failed' };
    }
  },

  async scheduleOnBackground(state) {
    if (!this.isNative() || !state || state.enabled === false) return false;
    try {
      const allowed = await this.hasPermission();
      if (!allowed) return false;
      await this.ensureChannels();
      await this.cancelAllManaged();
      const notifications = buildNotificationPayloads(state, Date.now());
      if (!notifications.length) return true;
      await LocalNotifications.schedule({ notifications });
      return true;
    } catch {
      return false;
    }
  },
};

export { buildNotificationPayloads };
