import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const MANAGED_IDS = [101, 102, 103, 104, 105, 106];

function buildNotificationPayloads(state = {}, nowMs = Date.now()) {
  const list = [];
  const now = new Date(nowMs);

  // 1. Daily chest ready (tomorrow morning 09:00 local time if claimed today, else +1h if unlocked)
  if (state.chestUnlocked) {
    const chestAt = state.chestClaimedToday
      ? new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 0, 0)
      : new Date(nowMs + 4 * 3600 * 1000);
    if (chestAt.getTime() > nowMs + 60_000) {
      list.push({
        id: 101,
        title: '🎁 Daily Chest Ready!',
        body: 'Claim your streak reward and keep your 7-day bonus alive.',
        schedule: { at: chestAt },
      });
    }
  }

  // 2. Daily quests reset (next local midnight + 5 min)
  if (state.questsUnlocked) {
    const nextReset = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 5, 0);
    if (nextReset.getTime() > nowMs + 60_000) {
      list.push({
        id: 102,
        title: '📜 Fresh Daily Quests!',
        body: 'New daily quests are ready to earn coins & gems.',
        schedule: { at: nextReset },
      });
    }
  }

  // 3. Mode charge full timers
  if ((state.blitzChargeAt || 0) > nowMs + 60_000) {
    list.push({
      id: 103,
      title: '⏱ Golden Blitz Ready!',
      body: 'Your Golden Blitz charge is recharged — slap for rewards!',
      schedule: { at: new Date(state.blitzChargeAt) },
    });
  }
  if ((state.prizeReadyAt || 0) > nowMs + 60_000) {
    list.push({
      id: 104,
      title: '🎰 Prize Fight Ready!',
      body: 'Prize Fight cooldown finished. Pick your contract and win big!',
      schedule: { at: new Date(state.prizeReadyAt) },
    });
  }
  if ((state.tournamentReadyAt || 0) > nowMs + 60_000) {
    list.push({
      id: 105,
      title: '🏆 Slap Tournament Ready!',
      body: 'A new 3-round Knockout Bracket is open — claim the Championship!',
      schedule: { at: new Date(state.tournamentReadyAt) },
    });
  }

  // 4. Offline 8h cap reached — only for players who actually own the
  // Offline Slap Miner and do not already have a full stash waiting.
  if (state.offlineUnlocked && !state.offlineCapFull) {
    const capMs = Math.max(3600_000, (state.offlineCapSec || 28800) * 1000);
    list.push({
      id: 106,
      title: '💰 Offline Coins Maxed Out!',
      body: 'Your hands filled the 8-hour stash. Tap in to collect!',
      schedule: { at: new Date(nowMs + capMs) },
    });
  }

  return list;
}

export const NotificationService = {
  isNative() {
    return Capacitor.isNativePlatform();
  },

  async hasPermission() {
    if (!this.isNative()) return false;
    try {
      const res = await LocalNotifications.checkPermissions();
      return res?.display === 'granted';
    } catch {
      return false;
    }
  },

  async requestPermissionIfNeeded() {
    if (!this.isNative()) return false;
    try {
      const cur = await LocalNotifications.checkPermissions();
      if (cur?.display === 'granted') return true;
      const req = await LocalNotifications.requestPermissions();
      return req?.display === 'granted';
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

  async scheduleOnBackground(state) {
    if (!this.isNative() || !state || state.enabled === false) return false;
    try {
      const allowed = await this.hasPermission();
      if (!allowed) return false;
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
