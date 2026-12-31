import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { AdMob, RewardAdPluginEvents, InterstitialAdPluginEvents, BannerAdPluginEvents } from '@capacitor-community/admob';
import { Purchases, PRODUCT_CATEGORY, LOG_LEVEL } from '@revenuecat/purchases-capacitor';
import { CONFIG } from '../game/config.js';
import { NotificationService } from './notifications.js';

// Google AdMob Ad Unit IDs — the single source of truth is CONFIG.ads.admob
// in src/game/config.js. To go live on a format: AdMob console -> Apps ->
// Idle Slapper -> Ad units -> Add ad unit, then paste the ID into
// CONFIG.ads.admob. While a live ID is empty, Google's TEST unit is used
// for that format and it earns nothing.
const ADMOB_CFG = (CONFIG && CONFIG.ads && CONFIG.ads.admob) || {};
// Global ads kill switch (CONFIG.ads.enabled). False since 2026-12-31:
// Google publisher suspension, see config.js. No AdMob init/preload/show
// at all while off; flip that one flag to restore.
const ADS_ENABLED = !(CONFIG && CONFIG.ads && CONFIG.ads.enabled === false);
const REWARDED_AD_UNIT_ID = ADMOB_CFG.rewardedId || 'ca-app-pub-4838625298188198/2176399244';
// Official Google AdMob Test Rewarded Ad Unit ID (fallback if live unit unverified)
const TEST_REWARDED_AD_UNIT_ID = 'ca-app-pub-3940256099942544/5224354917';
const INTERSTITIAL_AD_UNIT_ID = ADMOB_CFG.interstitialId || '';
const TEST_INTERSTITIAL_AD_UNIT_ID = 'ca-app-pub-3940256099942544/1033173712';
const BANNER_AD_UNIT_ID = ADMOB_CFG.bannerId || '';
const TEST_BANNER_AD_UNIT_ID = 'ca-app-pub-3940256099942544/6300978111';

// RevenueCat Public API Key (Google Play)
// Configurable via VITE_REVENUECAT_KEY (DEV builds also allow window.__REVENUECAT_KEY__).
const _IS_DEV_BRIDGE = !!(typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV);
export const REVENUECAT_GOOGLE_API_KEY =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_REVENUECAT_KEY) ||
  (_IS_DEV_BRIDGE && typeof window !== 'undefined' && window.__REVENUECAT_KEY__) ||
  'goog_XVNXRkjWHUFevwPwrsXdRaCjVwj';

export function getCandidateIds(id) {
  if (!id) return [];
  const clean = String(id)
    .replace(/^gem_gem_/, 'gem_')
    .replace(/^bundle_bundle_/, 'bundle_')
    .replace(/^feature_feature_/, 'feature_');
  const set = new Set([id, clean]);
  const m = /^(gem|bundle|feature)_(.+)$/.exec(clean);
  if (m) {
    set.add(m[2]);
    set.add(`com.idleslapper.game.${clean}`);
    set.add(`com.idleslapper.game.${m[2]}`);
  } else {
    set.add(`com.idleslapper.game.${clean}`);
  }
  return Array.from(set);
}

export const NativeBridge = {
  isNative: Capacitor.isNativePlatform(),
  notifications: NotificationService,
  getCandidateIds,
  admobInitialized: false,
  consentInfo: null,
  purchasesInitialized: false,
  rewardedPrepared: false,
  interstitialPrepared: false,
  bannerVisible: false,
  bannerHeight: 0,
  _bannerMargin: 60,
  activeRewardCallback: null,
  activeRewardDismissTimer: null,
  activeRewardWatchdog: null,
  activeRewardResumeTimer: null,
  activeRewardShowing: false,
  activeInterstitialCallback: null,
  activeInterstitialWatchdog: null,
  activeInterstitialResumeTimer: null,
  activeInterstitialShowing: false,
  activeInterstitialPresented: false,
  _interstitialPreparePromise: null,
  productsMap: {},
  packagesMap: {},
  _purchasesInitPromise: null,
  _productsLoadPromise: null,
  _onlineBillingBound: false,
  _pendingUserId: null,
  _hooks: {},

  setHooks(hooks) {
    if (hooks && typeof hooks === 'object') this._hooks = { ...this._hooks, ...hooks };
  },

  canRequestAds() {
    if (this.consentInfo && this.consentInfo.canRequestAds === false) return false;
    return true;
  },

  settleReward(ok) {
    if (this.activeRewardDismissTimer) { clearTimeout(this.activeRewardDismissTimer); this.activeRewardDismissTimer = null; }
    if (this.activeRewardWatchdog) { clearTimeout(this.activeRewardWatchdog); this.activeRewardWatchdog = null; }
    if (this.activeRewardResumeTimer) { clearTimeout(this.activeRewardResumeTimer); this.activeRewardResumeTimer = null; }
    this.activeRewardShowing = false;
    const cb = this.activeRewardCallback;
    this.activeRewardCallback = null;
    if (cb) {
      try { cb(!!ok); } catch (e) { console.warn('Reward callback error:', e); }
    }
  },

  settleInterstitial(ok) {
    if (this.activeInterstitialWatchdog) { clearTimeout(this.activeInterstitialWatchdog); this.activeInterstitialWatchdog = null; }
    if (this.activeInterstitialResumeTimer) { clearTimeout(this.activeInterstitialResumeTimer); this.activeInterstitialResumeTimer = null; }
    this.activeInterstitialShowing = false;
    this.activeInterstitialPresented = false;
    const cb = this.activeInterstitialCallback;
    this.activeInterstitialCallback = null;
    if (cb) {
      try { cb(!!ok); } catch (e) { console.warn('Interstitial callback error:', e); }
    }
  },

  isInterstitialPresented() {
    return !!this.activeInterstitialPresented;
  },

  // Settle a pending interstitial as not-shown and clear every lock.
  // Returns true when a callback was invoked. Used by the engine's
  // attempt/vault watchdogs when prepare/show hangs or Dismissed is lost.
  forceSettleInterstitial() {
    const hadCallback = !!this.activeInterstitialCallback;
    this.interstitialPrepared = false;
    this.settleInterstitial(false);
    if (this.isNative && this.admobInitialized) this.prepareInterstitialAd();
    return hadCallback;
  },

  syncBannerHeightCss(px) {
    try {
      const h = Math.max(0, Math.ceil(Number(px) || 0));
      const root = document.getElementById('app') || document.documentElement;
      if (root) root.style.setProperty('--banner-h', h + 'px');
    } catch {}
  },

  computeBannerMargin() {
    try {
      const nav = document.getElementById('bottomNav');
      if (nav) {
        const rect = nav.getBoundingClientRect();
        if (rect && rect.height > 0) {
          return Math.max(60, Math.ceil(rect.height));
        }
      }
      const rootStyle = getComputedStyle(document.documentElement);
      const sab = parseFloat(rootStyle.getPropertyValue('--sab')) || 0;
      return Math.max(60, Math.ceil(60 + sab));
    } catch {
      return 60;
    }
  },

  async init() {
    if (!this.isNative) {
      console.log('Running in Web/Browser Mode - Native bridge using web simulations.');
      return;
    }

    try {
      // 1. Status Bar & Splash Screen (True Fullscreen)
      try {
        await StatusBar.hide();
      } catch {
        await StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
      }
      await SplashScreen.hide();

      // App state change (Mute audio / pause on minimize, recover ad locks on return)
      App.addListener('appStateChange', ({ isActive }) => {
        if (!isActive) {
          if (typeof window.__handleAppHide === 'function') window.__handleAppHide();
        } else {
          if (typeof window.__handleAppShow === 'function') window.__handleAppShow();
          StatusBar.hide().catch(() => {});
          // If the native ad Activity closed without delivering Dismissed/FailedToShow,
          // give callbacks a short grace window after WebView regain-focus then unlock.
          if (this.activeRewardShowing && this.activeRewardCallback && !this.activeRewardResumeTimer) {
            this.activeRewardResumeTimer = setTimeout(() => {
              this.activeRewardResumeTimer = null;
              if (this.activeRewardShowing && this.activeRewardCallback) {
                console.warn('AdMob rewarded callback missing after resume — unlocking safely.');
                this.rewardedPrepared = false;
                this.settleReward(false);
                this.prepareRewardedAd();
              }
            }, 2500);
          }
          if (this.activeInterstitialShowing && this.activeInterstitialCallback && !this.activeInterstitialResumeTimer) {
            this.activeInterstitialResumeTimer = setTimeout(() => {
              this.activeInterstitialResumeTimer = null;
              if (this.activeInterstitialShowing && this.activeInterstitialCallback) {
                console.warn('AdMob interstitial callback missing after resume — unlocking safely.');
                this.interstitialPrepared = false;
                this.settleInterstitial(false);
                this.prepareInterstitialAd();
              }
            }, 2500);
          }
        }
      });

      // 2. Hardware Back Button Handling
      App.addListener('backButton', () => {
        const isShown = (el) => !!el && (el.classList.contains('open') || (el.style.display && el.style.display !== 'none'));
        const adModal = document.getElementById('adModal');
        if (this.activeRewardShowing || this.activeInterstitialShowing || (adModal && adModal.style.display !== 'none')) {
          return; // Don't interrupt active ad playback
        }

        const mockModal = document.getElementById('mockCheckout');
        if (mockModal && mockModal.classList.contains('open')) {
          const cancelBtn = document.getElementById('mockCancel');
          if (cancelBtn) cancelBtn.click();
          else mockModal.classList.remove('open');
          return;
        }

        const p2Offer = document.getElementById('phase2OfferOverlay');
        if (p2Offer && p2Offer.style.display !== 'none') {
          const closeBtn = document.getElementById('p2oCloseBtn');
          if (closeBtn) closeBtn.click();
          else p2Offer.style.display = 'none';
          return;
        }

        const rushTier = document.getElementById('rushTierOverlay');
        if (rushTier && rushTier.classList.contains('open')) {
          const rtBack = document.getElementById('rtBack');
          if (rtBack) rtBack.click();
          else rushTier.classList.remove('open');
          return;
        }

        const moreSheet = document.getElementById('moreSheetOverlay');
        if (moreSheet && moreSheet.style.display !== 'none') {
          moreSheet.style.display = 'none';
          if (this._hooks?.refreshBanner) this._hooks.refreshBanner();
          return;
        }

        const chestModal = document.getElementById('chestModalOverlay');
        if (chestModal && chestModal.style.display !== 'none') {
          const closeBtn = document.getElementById('chestModalClose');
          if (closeBtn) closeBtn.click();
          else chestModal.style.display = 'none';
          return;
        }


        const sigIntel = document.getElementById('sigIntel');
        if (sigIntel && sigIntel.classList.contains('open')) {
          const backBtn = document.getElementById('siBack');
          if (backBtn) backBtn.click();
          else sigIntel.classList.remove('open');
          return;
        }

        const blitzTiers = document.getElementById('blitzTiersPanel');
        if (isShown(blitzTiers)) {
          blitzTiers.style.display = 'none';
          return;
        }

        const tutOverlay = document.getElementById('tutOverlay');
        if (tutOverlay && tutOverlay.classList.contains('on')) {
          if (this._hooks?.tutEnd) this._hooks.tutEnd();
          else tutOverlay.classList.remove('on');
          return;
        }

        const introOverlay = document.getElementById('introOverlay');
        if (introOverlay && introOverlay.classList.contains('open')) {
          const skipBtn = document.getElementById('introSkip');
          if (skipBtn) skipBtn.click();
          else introOverlay.classList.remove('open');
          return;
        }

        const awayCard = document.getElementById('awayCard');
        if (awayCard && awayCard.classList.contains('open')) {
          const claimBtn = document.getElementById('awayClaim');
          if (claimBtn) claimBtn.click();
          else awayCard.classList.remove('open');
          return;
        }

        const levelUp = document.getElementById('levelUpOverlay');
        if (levelUp && levelUp.classList.contains('open')) {
          levelUp.click();
          return;
        }

        const skillReward = document.getElementById('skillRewardOverlay');
        if (skillReward && skillReward.style.display !== 'none') {
          const srClaim = document.getElementById('srClaimBtn');
          if (srClaim) srClaim.click();
          return;
        }

        const specialUnlock = document.getElementById('specialUnlockOverlay');
        if (specialUnlock && specialUnlock.style.display !== 'none') {
          const suClaim = document.getElementById('suClaimBtn');
          if (suClaim) suClaim.click();
          return;
        }

        const modeUnlock = document.getElementById('modeUnlockOverlay');
        if (modeUnlock && modeUnlock.style.display !== 'none') {
          const muLater = document.getElementById('muLaterBtn');
          if (muLater) muLater.click();
          return;
        }

        const draftOverlay = document.getElementById('draftOverlay');
        if (draftOverlay && draftOverlay.style.display !== 'none') {
          return; // Draft choice requires picking a buff so mode cooldown isn't wasted
        }

        const bossIntro = document.getElementById('bossIntro');
        if (bossIntro && bossIntro.classList.contains('open')) {
          bossIntro.click();
          return;
        }

        const endOverlay = document.getElementById('endOverlay');
        if (endOverlay && endOverlay.classList.contains('open')) {
          const homeBtn = document.getElementById('endHomeBtn');
          if (homeBtn) homeBtn.click();
          return;
        }

        const ascendOverlay = document.getElementById('ascendOverlay');
        if (ascendOverlay && ascendOverlay.style.display !== 'none') {
          const closeBtn = document.getElementById('ascCloseBtn');
          if (closeBtn) closeBtn.click();
          else ascendOverlay.style.display = 'none';
          return;
        }

        const eventOverlay = document.getElementById('eventOverlay');
        if (eventOverlay && eventOverlay.style.display !== 'none') {
          const closeBtn = document.getElementById('evCloseBtn');
          if (closeBtn) closeBtn.click();
          else eventOverlay.style.display = 'none';
          return;
        }

        const plinkoOverlay = document.getElementById('plinkoOverlay');
        if (plinkoOverlay && plinkoOverlay.classList.contains('open')) {
          const pkBack = document.getElementById('pkBackBtn');
          if (pkBack && pkBack.disabled) return; // Ad break in progress
          if (pkBack) pkBack.click();
          else plinkoOverlay.classList.remove('open');
          return;
        }

        const prizeOverlay = document.getElementById('prizeOverlay');
        if (prizeOverlay && prizeOverlay.classList.contains('open')) {
          const pzBack = document.getElementById('pzBackBtn');
          if (pzBack && pzBack.style.display !== 'none') {
            pzBack.click();
          } else {
            // Mid-run with cleared floors: never silently forfeit the pot on Back
            if (this._hooks?.toast) this._hooks.toast('[[ico:bag]] Tap CASH OUT or pick a contract to continue.', 2200);
          }
          return;
        }

        const challengeOverlay = document.getElementById('challengeOverlay');
        if (challengeOverlay && challengeOverlay.classList.contains('open')) {
          const chBack = document.getElementById('chBackBtn');
          if (chBack) chBack.click();
          else challengeOverlay.classList.remove('open');
          return;
        }

        const modeResult = document.getElementById('modeResultOverlay');
        if (modeResult && modeResult.style.display !== 'none') {
          const mrHome = document.getElementById('mrHomeBtn');
          const mrPrimary = document.getElementById('mrPrimaryBtn');
          if (mrHome && mrHome.style.display !== 'none') mrHome.click();
          else if (mrPrimary) mrPrimary.click();
          return;
        }

        const pauseOverlay = document.getElementById('pauseOverlay');
        if (pauseOverlay && pauseOverlay.style.display !== 'none') {
          const resumeBtn = document.getElementById('pauseResumeBtn');
          if (resumeBtn) resumeBtn.click();
          return;
        }

        const gState = this._hooks?.getState ? this._hooks.getState() : null;
        if (gState && gState.tab === 'battle' && !gState.menuOpen) {
          const attrPanel = document.getElementById('attrPanel');
          if (attrPanel && attrPanel.classList.contains('open')) {
            const toggle = document.getElementById('attrToggle');
            if (toggle) toggle.click();
            return;
          }
          if (gState.phase === 'fighting' && gState.running) {
            const pauseBtn = document.getElementById('pauseBtn');
            if (pauseBtn) { pauseBtn.click(); return; }
          }
          if (this._hooks?.switchTab) {
            this._hooks.switchTab('home');
            return;
          }
        }

        // Navigate back to Home if on another menu tab
        const activePage = document.querySelector('.page.active');
        if (activePage && activePage.id !== 'pageHome' && this._hooks?.switchTab) {
          this._hooks.switchTab('home');
          return;
        }

        // Exit app
        App.exitApp();
      });

      // 3. Initialize Google Play Billing (RevenueCat) in parallel with AdMob so
      // slow ad layout/preloads never delay or block store pricing/purchases.
      const purchasesPromise = this.initPurchases(REVENUECAT_GOOGLE_API_KEY).catch((e) => {
        console.warn('RevenueCat init error:', e);
      });
      if (typeof window !== 'undefined' && !this._onlineBillingBound) {
        this._onlineBillingBound = true;
        window.addEventListener('online', () => {
          if (this.isNative && Object.keys(this.productsMap).length === 0) {
            this.ensurePurchasesReady().catch(() => {});
          }
        });
      }

      // 4. UMP consent (EEA/UK GDPR) BEFORE AdMob initialization and any ad
      // loads. Fully defensive: if no GDPR message is configured in the AdMob
      // console, if the user is outside a regulated region, or if the consent
      // SDK errors/times out, this resolves quietly and ads proceed exactly
      // as before. It must never break boot or ad loading.
      if (!ADS_ENABLED) {
        console.log('[AdMob] Ads disabled via CONFIG.ads.enabled — skipping consent + AdMob initialization.');
        this.adUnits = { rewarded: 'disabled', interstitial: 'disabled', banner: 'disabled' };
        await purchasesPromise;
        return;
      }
      await this.requestConsent();
      if (!this.canRequestAds()) {
        console.warn('[AdMob] UMP consent does not allow ad requests — skipping AdMob initialization.');
        this.adUnits = { rewarded: 'disabled', interstitial: 'disabled', banner: 'disabled' };
        await purchasesPromise;
        return;
      }

      // 5. Initialize AdMob (Production Mode - test mode disabled)
      await AdMob.initialize({
        requestTrackingAuthorization: true,
        initializeForTesting: false,
      });
      this.admobInitialized = true;
      // Say loudly which formats are earning (live) vs on Google test units.
      this.adUnits = {
        rewarded: REWARDED_AD_UNIT_ID ? 'live' : (_IS_DEV_BRIDGE ? 'test' : 'disabled'),
        interstitial: INTERSTITIAL_AD_UNIT_ID ? 'live' : (_IS_DEV_BRIDGE ? 'test' : 'disabled'),
        banner: BANNER_AD_UNIT_ID ? 'live' : (_IS_DEV_BRIDGE ? 'test' : 'disabled'),
      };
      const onTest = Object.keys(this.adUnits).filter((k) => this.adUnits[k] === 'test');
      if (onTest.length) console.warn('[AdMob] Running on Google TEST ad units (no revenue) for: ' + onTest.join(', ') + '. Paste live unit IDs into CONFIG.ads.admob in src/game/config.js.');
      else console.log('[AdMob] All ad formats are on LIVE units.');

      // Setup Rewarded Ad listeners
      AdMob.addListener(RewardAdPluginEvents.Rewarded, (reward) => {
        console.log('Native AdMob Reward granted:', reward);
        this.settleReward(true);
      });

      AdMob.addListener(RewardAdPluginEvents.FailedToShow, (err) => {
        console.warn('AdMob rewarded failed to show:', err);
        this.rewardedPrepared = false;
        this.settleReward(false);
        this.prepareRewardedAd();
      });

      AdMob.addListener(RewardAdPluginEvents.Dismissed, () => {
        this.rewardedPrepared = false;
        if (this.activeRewardDismissTimer) clearTimeout(this.activeRewardDismissTimer);
        this.activeRewardDismissTimer = setTimeout(() => {
          this.activeRewardDismissTimer = null;
          if (this.activeRewardCallback) this.settleReward(false);
        }, 650);
        this.prepareRewardedAd(); // Pre-load next rewarded ad
      });

      AdMob.addListener(RewardAdPluginEvents.FailedToLoad, (err) => {
        console.warn('AdMob rewarded failed to load:', err);
        this.rewardedPrepared = false;
      });

      // Setup Interstitial Ad listeners
      AdMob.addListener(InterstitialAdPluginEvents.Dismissed, () => {
        this.interstitialPrepared = false;
        this.settleInterstitial(true);
        this.prepareInterstitialAd(); // Pre-load next interstitial
      });

      AdMob.addListener(InterstitialAdPluginEvents.FailedToShow, (err) => {
        console.warn('AdMob interstitial failed to show:', err);
        this.interstitialPrepared = false;
        this.settleInterstitial(false);
        this.prepareInterstitialAd();
      });

      AdMob.addListener(InterstitialAdPluginEvents.FailedToLoad, (err) => {
        console.warn('AdMob interstitial failed to load:', err);
        this.interstitialPrepared = false;
      });

      // Track live adaptive banner height so CSS padding stays exact
      AdMob.addListener(BannerAdPluginEvents.SizeChanged, (info) => {
        const h = (info && typeof info.height === 'number') ? info.height : 0;
        this.bannerHeight = h;
        this.syncBannerHeightCss(this.bannerVisible && this._wantBanner ? h : 0);
        // Self-heal: a banner materialising while unwanted (e.g. late show
        // completing after entering battle) gets hidden immediately.
        if (h > 0 && !this._wantBanner) this.hideBanner();
      });

      AdMob.addListener(BannerAdPluginEvents.FailedToLoad, () => {
        this.bannerVisible = false;
        this.bannerHeight = 0;
        this.syncBannerHeightCss(0);
      });

      // Pre-load ads in background and wait for billing init as well
      await Promise.all([
        this.prepareRewardedAd().catch(() => {}),
        this.prepareInterstitialAd().catch(() => {}),
        purchasesPromise
      ]);
      console.log('Native AdMob initialized in Production Mode.');
    } catch (err) {
      console.warn('NativeBridge initialization error:', err);
    }
  },

  // Google UMP consent flow (@capacitor-community/admob consent API).
  // Native-only: on web this is a complete no-op. On timeout or error we fail
  // closed (canRequestAds: false) so ads never initialize without consent.
  async requestConsent() {
    if (!this.isNative) return null;
    const withTimeout = (p, ms) => Promise.race([
      p,
      new Promise((resolve) => setTimeout(() => resolve(null), ms)),
    ]);
    try {
      const info = await withTimeout(AdMob.requestConsentInfo(), 8000);
      if (!info) {
        console.warn('[AdMob] Consent info unavailable (timeout) — failing closed for GDPR safety.');
        this.consentInfo = { status: 'UNKNOWN', canRequestAds: false };
        return this.consentInfo;
      }
      this.consentInfo = info;
      console.log('[AdMob] Consent status:', info.status, '| canRequestAds:', info.canRequestAds);
      if (info.status === 'REQUIRED' && info.isConsentFormAvailable) {
        try {
          // Generous guard timeout only as a boot-stall backstop; a presented
          // form normally resolves when the user dismisses it.
          const after = await withTimeout(AdMob.showConsentForm(), 120000);
          if (after) this.consentInfo = after;
        } catch (formErr) {
          console.warn('[AdMob] Consent form failed — keeping prior consent state:', formErr);
        }
      }
      return this.consentInfo;
    } catch (err) {
      console.warn('[AdMob] Consent flow error — failing closed for GDPR safety:', err);
      this.consentInfo = { status: 'UNKNOWN', canRequestAds: false };
      return this.consentInfo;
    }
  },

  // True when Google says a "Privacy options" entry point must be reachable
  // (set after requestConsent()). A settings button can call
  // NativeBridge.showPrivacyOptions() when this is true.
  privacyOptionsRequired() {
    return !!(this.consentInfo && this.consentInfo.privacyOptionsRequirementStatus === 'REQUIRED');
  },

  async showPrivacyOptions() {
    if (!this.isNative) return false;
    try {
      await AdMob.showPrivacyOptionsForm();
      return true;
    } catch (err) {
      console.warn('[AdMob] Privacy options form failed:', err);
      return false;
    }
  },

  async prepareRewardedAd() {
    if (!ADS_ENABLED) return;
    if (!this.isNative || !this.admobInitialized || !this.canRequestAds()) return;
    const isDev = !!(typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV);
    try {
      const adId = REWARDED_AD_UNIT_ID || (isDev ? TEST_REWARDED_AD_UNIT_ID : '');
      if (!adId) {
        console.warn('AdMob: No rewarded ad unit ID configured.');
        this.rewardedPrepared = false;
        return;
      }
      console.log('AdMob: Requesting rewarded ad with unit ID:', adId);
      await AdMob.prepareRewardVideoAd({
        adId,
      });
      this.rewardedPrepared = true;
      console.log('AdMob: Rewarded ad prepared successfully.');
    } catch (e) {
      if (isDev) {
        console.warn('AdMob: Live rewarded unit not filled in dev, falling back to test unit:', e);
        try {
          await AdMob.prepareRewardVideoAd({
            adId: TEST_REWARDED_AD_UNIT_ID,
          });
          this.rewardedPrepared = true;
          return;
        } catch (err2) {
          console.warn('AdMob: Failed to load test rewarded ad:', err2);
        }
      } else {
        console.warn('AdMob: Rewarded ad not filled:', e);
      }
      this.rewardedPrepared = false;
    }
  },

  async showRewardedAd(onComplete, _placement = 'default') {
    if (!ADS_ENABLED) return false;
    if (!this.isNative || !this.canRequestAds()) {
      return false;
    }
    if (this.activeRewardShowing || this.activeRewardCallback) {
      console.warn('AdMob: Rewarded ad already in progress — ignoring overlapping request.');
      return false;
    }

    try {
      this.activeRewardCallback = onComplete;
      if (!this.rewardedPrepared) {
        console.log('AdMob: Rewarded ad not yet prepared, attempting prepare now...');
        await this.prepareRewardedAd();
      }
      if (!this.rewardedPrepared) {
        console.warn('AdMob: Rewarded ad could not be prepared.');
        this.activeRewardCallback = null;
        return false;
      }
      this.activeRewardShowing = true;
      if (this.activeRewardWatchdog) clearTimeout(this.activeRewardWatchdog);
      this.activeRewardWatchdog = setTimeout(() => {
        if (this.activeRewardShowing && this.activeRewardCallback) {
          console.warn('AdMob: Rewarded ad watchdog expired — releasing lock.');
          this.rewardedPrepared = false;
          this.settleReward(false);
          this.prepareRewardedAd();
        }
      }, 95000);
      await AdMob.showRewardVideoAd();
      return true;
    } catch (err) {
      console.warn('Native AdMob show error:', err);
      this.rewardedPrepared = false;
      this.activeRewardShowing = false;
      if (this.activeRewardWatchdog) { clearTimeout(this.activeRewardWatchdog); this.activeRewardWatchdog = null; }
      this.activeRewardCallback = null;
      return false;
    }
  },

  // Interstitial: pre-caches next interstitial for instant playback (shown every 4 campaign wins)
  async prepareInterstitialAd() {
    if (!ADS_ENABLED) return;
    if (!this.isNative || !this.admobInitialized || !this.canRequestAds()) return;
    if (this.interstitialPrepared) return;
    if (this._interstitialPreparePromise) return this._interstitialPreparePromise;
    const isDev = !!(typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV);
    const adId = INTERSTITIAL_AD_UNIT_ID || (isDev ? TEST_INTERSTITIAL_AD_UNIT_ID : '');
    if (!adId) {
      this.interstitialPrepared = false;
      return;
    }
    const prepare = (async () => {
      try {
        // 6s cap so prepare+show fits the engine's 9s attempt deadline.
        // A load that lands after the cap still counts: the old race
        // discarded it, leaving interstitialPrepared=false over a
        // natively-loaded ad and forcing a doomed re-prepare.
        const load = AdMob.prepareInterstitial({ adId }).then(() => {
          this.interstitialPrepared = true;
          console.log('AdMob: Interstitial ad prepared successfully.');
        });
        load.catch(() => {}); // handled by the race / late path below
        await Promise.race([
          load,
          new Promise((_, reject) => setTimeout(() => reject(new Error('prepare timeout')), 6000)),
        ]);
      } catch (err) {
        console.warn('AdMob: Failed to prepare interstitial ad:', err);
        // Only clear the flag if the load truly failed; on timeout the
        // late-success handler above may still set it.
        if (!this.interstitialPrepared) this.interstitialPrepared = false;
      } finally {
        if (this._interstitialPreparePromise === prepare) this._interstitialPreparePromise = null;
      }
    })();
    this._interstitialPreparePromise = prepare;
    return prepare;
  },

  async showInterstitial(onClose) {
    if (!ADS_ENABLED) { if (typeof onClose === 'function') onClose(false); return false; }
    if (!this.isNative) {
      console.log('[Ads] Interstitial requested (web mode — simulated).');
      if (onClose) onClose(false);
      return false;
    }
    // Never overwrite a pending callback: the overwritten caller would
    // wait forever for a close event (Vault PLAY stuck on AD BREAK).
    if (this.activeInterstitialCallback) {
      console.warn('AdMob: Interstitial already pending — refusing overlap.');
      if (onClose) onClose(false);
      return false;
    }
    try {
      this.activeInterstitialCallback = onClose;
      this.activeInterstitialPresented = false;
      if (!this.interstitialPrepared) {
        console.log('AdMob: Interstitial not yet prepared, preparing now...');
        await this.prepareInterstitialAd();
      }
      // A watchdog may have force-settled us while preparing.
      if (this.activeInterstitialCallback !== onClose) return false;
      if (!this.interstitialPrepared) {
        console.warn('AdMob: Interstitial could not be prepared.');
        this.settleInterstitial(false);
        return false;
      }
      this.activeInterstitialShowing = true;
      if (this.activeInterstitialWatchdog) clearTimeout(this.activeInterstitialWatchdog);
      this.activeInterstitialWatchdog = setTimeout(() => {
        if (this.activeInterstitialShowing && this.activeInterstitialCallback) {
          console.warn('AdMob: Interstitial ad watchdog expired — releasing lock.');
          this.interstitialPrepared = false;
          this.settleInterstitial(false);
          this.prepareInterstitialAd();
        }
      }, 75000);
      // Cap the show call itself: a hung plugin promise must settle as
      // no-fill, not strand the caller. If the ad presents late, the
      // Dismissed listener still fires and re-prepares the next one.
      await Promise.race([
        AdMob.showInterstitial(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('show timeout')), 5000)),
      ]);
      this.interstitialPrepared = false;
      if (this.activeInterstitialCallback === onClose) this.activeInterstitialPresented = true;
      return true;
    } catch (err) {
      console.warn('Native AdMob interstitial error:', err);
      this.interstitialPrepared = false;
      // Only settle our own attempt; a force-settle may have replaced it.
      if (this.activeInterstitialCallback === onClose) this.settleInterstitial(false);
      return false;
    }
  },

  isInterstitialShowing() {
    return !!this.activeInterstitialShowing;
  },

  adUnitStatus() {
    return this.adUnits || {
      rewarded: REWARDED_AD_UNIT_ID ? 'live' : (_IS_DEV_BRIDGE ? 'test' : 'disabled'),
      interstitial: INTERSTITIAL_AD_UNIT_ID ? 'live' : (_IS_DEV_BRIDGE ? 'test' : 'disabled'),
      banner: BANNER_AD_UNIT_ID ? 'live' : (_IS_DEV_BRIDGE ? 'test' : 'disabled'),
    };
  },

  // Banner: shown on all menu screens (every tab except Battle/gameplay).
  // Desired-state reconciler: show/hide only record intent (_wantBanner)
  // and a single coalesced loop drives the native view to match, so rapid
  // hub->battle->hub flips can never strand a banner over gameplay.
  // Hide = hideBanner + removeBanner (destroy the native view): a merely
  // hidden AdView can be resurrected by the plugin/activity lifecycle
  // (auto-refresh, interstitial dismiss, resume) with no JS event, which
  // is how the banner kept reappearing over the fight covering player HP.
  // Show always creates a fresh view, so reshow after destroy is reliable.
  // Force (gameplay entry + 1s battle watchdog) re-runs the native
  // hide/remove even when JS believes the banner is already gone.
  _reconcileBanner() {
    if (this._bannerReconciling) {
      this._bannerReconcileAgain = true;
      return this._bannerChain;
    }
    this._bannerReconciling = true;
    this._bannerChain = (async () => {
      try {
        do {
          this._bannerReconcileAgain = false;
          await this._applyBannerState();
        } while (this._bannerReconcileAgain);
      } finally {
        this._bannerReconciling = false;
      }
    })();
    return this._bannerChain;
  },

  async _applyBannerState() {
    if (this._wantBanner) {
      if (!this.canRequestAds()) return false;
      const margin = this.computeBannerMargin();
      if (this.bannerVisible && Math.abs(margin - (this._bannerMargin || 60)) <= 2) return true;
      const isDev = !!(typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV);
      const adId = BANNER_AD_UNIT_ID || (isDev ? TEST_BANNER_AD_UNIT_ID : '');
      if (!adId) return false;
      if (this.bannerVisible) await this._destroyBanner(); // margin changed: recreate
      this._bannerPending = true;
      this._bannerMargin = margin;
      try {
        await AdMob.showBanner({ adId, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin });
        this.bannerVisible = true;
        if (!this._wantBanner) {
          await this._destroyBanner();
          return false;
        }
        this.syncBannerHeightCss(this.bannerHeight || 56);
        return true;
      } catch (err) {
        this.bannerVisible = false;
        this.syncBannerHeightCss(0);
        console.warn('Native AdMob banner error:', err);
        return false;
      } finally {
        this._bannerPending = false;
      }
    }
    return this._destroyBanner();
  },

  async _destroyBanner() {
    this.syncBannerHeightCss(0);
    try { await AdMob.hideBanner(); } catch { /* never shown / already gone */ }
    try {
      await AdMob.removeBanner();
      this.bannerVisible = false;
      this.bannerHeight = 0;
      return true;
    } catch {
      // One retry: a failed native remove must not strand the banner.
      try {
        await new Promise((r) => setTimeout(r, 400));
        if (this._wantBanner) return false;
        await AdMob.removeBanner();
        this.bannerVisible = false;
        this.bannerHeight = 0;
        return true;
      } catch { return false; }
    }
  },

  async showBanner(force) {
    if (!ADS_ENABLED) return false;
    if (!this.isNative) return false;
    this._wantBanner = true;
    this._bannerGen = (this._bannerGen || 0) + 1;
    if (!force && this.bannerVisible && !this._bannerReconciling) return true;
    return this._reconcileBanner();
  },

  async hideBanner(force) {
    if (!this.isNative) return false;
    this._wantBanner = false;
    this._bannerGen = (this._bannerGen || 0) + 1;
    this.syncBannerHeightCss(0);
    // Non-force hide when already destroyed is a no-op; force (battle
    // entry/watchdog/resume) always reaches native to kill a desynced view.
    if (!force && !this.bannerVisible && !this._bannerPending && !this._bannerReconciling) return true;
    return this._reconcileBanner();
  },

  // RevenueCat / Google Play Billing
  async initPurchases(revenueCatApiKey = REVENUECAT_GOOGLE_API_KEY) {
    if (!this.isNative || !revenueCatApiKey) {
      if (!this.isNative) {
        console.log('[RevenueCat] Browser mode: native Google Play Billing disabled.');
      }
      return false;
    }
    if (this._purchasesInitPromise) {
      return this._purchasesInitPromise;
    }
    this._purchasesInitPromise = (async () => {
      try {
        if (!this.purchasesInitialized) {
          const isDev = !!(typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV);
          try {
            await Purchases.setLogLevel({ level: isDev ? LOG_LEVEL.DEBUG : LOG_LEVEL.WARN });
          } catch (logErr) {
            console.warn('[RevenueCat] Could not set log level:', logErr);
          }
          await Purchases.configure({ apiKey: revenueCatApiKey });
          this.purchasesInitialized = true;
          console.log('[RevenueCat] Google Play Purchases bridge initialized via RevenueCat.');
          if (this._pendingUserId) {
            const pendingUid = this._pendingUserId;
            this._pendingUserId = null;
            try {
              await Purchases.logIn({ appUserID: pendingUid });
              console.log('[RevenueCat] Applied pending user identity:', pendingUid);
            } catch (loginErr) {
              console.warn('[RevenueCat] Pending logIn error:', loginErr);
            }
          }
        }
        await this.loadProducts();
        return true;
      } catch (e) {
        console.warn('[RevenueCat] Failed to initialize Google Play Purchases:', e);
        return false;
      } finally {
        this._purchasesInitPromise = null;
      }
    })();
    return this._purchasesInitPromise;
  },

  async ensurePurchasesReady(revenueCatApiKey = REVENUECAT_GOOGLE_API_KEY) {
    if (!this.isNative || !revenueCatApiKey) return false;
    if (!this.purchasesInitialized || this._purchasesInitPromise) {
      await this.initPurchases(revenueCatApiKey);
    } else if (Object.keys(this.productsMap).length === 0) {
      await this.loadProducts();
    }
    return !!this.purchasesInitialized;
  },

  mapProductAliases(product, pkg = null) {
    if (!product || !product.identifier) return;
    const candidates = getCandidateIds(product.identifier);
    for (const cand of candidates) {
      this.productsMap[cand] = product;
      if (pkg) this.packagesMap[cand] = pkg;
    }
    if (pkg && pkg.identifier) {
      this.packagesMap[pkg.identifier] = pkg;
      for (const cand of getCandidateIds(pkg.identifier)) {
        this.packagesMap[cand] = pkg;
      }
    }
  },

  async loadProducts(productIds) {
    if (!this.isNative || !this.purchasesInitialized) return {};
    if (!productIds && this._productsLoadPromise) {
      return this._productsLoadPromise;
    }
    const run = async () => {
      try {
        const baseIds = productIds || (CONFIG && CONFIG.products ? CONFIG.products.map(p => p.id) : [
          'bundle_starter', 'bundle_weapon_x', 'bundle_inferno', 'bundle_dragon', 'bundle_cosmic',
          'gem_pouch', 'gem_sack', 'gem_chest', 'gem_vault', 'gem_treasury', 'gem_mountain',
          'feature_vip', 'feature_remove_ads', 'feature_vip_noads', 'feature_frenzy_boost'
        ]);

        const allCandidatesSet = new Set();
        for (const id of baseIds) {
          for (const cand of getCandidateIds(id)) {
            allCandidatesSet.add(cand);
          }
        }
        const candidateList = Array.from(allCandidatesSet);

        // 1. Fetch In-App Products (NON_SUBSCRIPTION is required for Android Google Play one-time purchases)
        try {
          const { products } = await Purchases.getProducts({
            productIdentifiers: candidateList,
            type: PRODUCT_CATEGORY.NON_SUBSCRIPTION
          });
          if (products && products.length > 0) {
            for (const p of products) {
              this.mapProductAliases(p);
            }
            console.log(`[RevenueCat] Preloaded ${products.length} non-subscription products:`, products.map(p => p.identifier));
          }
        } catch (errNonSub) {
          console.warn('[RevenueCat] getProducts(NON_SUBSCRIPTION) error:', errNonSub);
        }

        // 2. Fallback: Also try without type filter if 0 products found
        if (Object.keys(this.productsMap).length === 0) {
          try {
            const { products: anyProducts } = await Purchases.getProducts({
              productIdentifiers: candidateList
            });
            if (anyProducts && anyProducts.length > 0) {
              for (const p of anyProducts) {
                this.mapProductAliases(p);
              }
              console.log(`[RevenueCat] Preloaded ${anyProducts.length} default products:`, anyProducts.map(p => p.identifier));
            }
          } catch (errAny) {
            console.warn('[RevenueCat] getProducts() fallback error:', errAny);
          }
        }

        // 3. Fetch Offerings (checks all offerings, not just current)
        try {
          const offerings = await Purchases.getOfferings();
          if (offerings) {
            const offeringList = [
              ...(offerings.current ? [offerings.current] : []),
              ...(offerings.all ? Object.values(offerings.all) : [])
            ];
            for (const off of offeringList) {
              if (off && off.availablePackages) {
                for (const pkg of off.availablePackages) {
                  if (pkg.product) {
                    this.mapProductAliases(pkg.product, pkg);
                  }
                }
              }
            }
            console.log(`[RevenueCat] Offerings processed. Total products mapped: ${Object.keys(this.productsMap).length}`);
          }
        } catch (offErr) {
          console.warn('[RevenueCat] getOfferings fallback error:', offErr);
        }

        if (Object.keys(this.productsMap).length > 0 && this._hooks) {
          if (typeof this._hooks.renderShop === 'function') this._hooks.renderShop();
          const st = typeof this._hooks.getState === 'function' ? this._hooks.getState() : null;
          if (st && st.tab === 'home' && typeof this._hooks.updateAdBoostersUi === 'function') {
            this._hooks.updateAdBoostersUi();
          }
        }

        return this.productsMap;
      } catch (err) {
        console.warn('[RevenueCat] Failed to load store products:', err);
        return {};
      }
    };
    if (!productIds) {
      this._productsLoadPromise = run().finally(() => {
        this._productsLoadPromise = null;
      });
      return this._productsLoadPromise;
    }
    return run();
  },

  async purchaseGooglePlayProduct(productIdentifier) {
    if (!this.isNative || !this.purchasesInitialized) {
      return { success: false, reason: 'not_native' };
    }
    try {
      const candidates = getCandidateIds(productIdentifier);
      let product = null;
      let packageMatch = null;

      for (const c of candidates) {
        if (this.productsMap[c]) { product = this.productsMap[c]; break; }
        if (this.packagesMap[c]) { packageMatch = this.packagesMap[c]; break; }
      }

      // If not yet cached, fetch candidate list from Google Play
      if (!product && !packageMatch) {
        console.log(`[RevenueCat] Querying Google Play for candidates:`, candidates);
        try {
          const { products } = await Purchases.getProducts({
            productIdentifiers: candidates,
            type: PRODUCT_CATEGORY.NON_SUBSCRIPTION
          });
          if (products && products.length > 0) {
            for (const p of products) {
              this.mapProductAliases(p);
            }
            product = products[0];
          }
        } catch (fetchErr) {
          console.warn(`[RevenueCat] Failed fetching product candidates (NON_SUB):`, fetchErr);
        }
      }

      // Fallback fetch without type filter if still not found
      if (!product && !packageMatch) {
        try {
          const { products: anyProducts } = await Purchases.getProducts({
            productIdentifiers: candidates
          });
          if (anyProducts && anyProducts.length > 0) {
            for (const p of anyProducts) {
              this.mapProductAliases(p);
            }
            product = anyProducts[0];
          }
        } catch (fetchErrAny) {
          console.warn(`[RevenueCat] Failed fetching product candidates (fallback):`, fetchErrAny);
        }
      }

      // If still not found, check offerings directly
      if (!product && !packageMatch) {
        try {
          const offerings = await Purchases.getOfferings();
          if (offerings) {
            const allOffs = [
              ...(offerings.current ? [offerings.current] : []),
              ...(offerings.all ? Object.values(offerings.all) : [])
            ];
            for (const off of allOffs) {
              if (off && off.availablePackages) {
                for (const pkg of off.availablePackages) {
                  if (candidates.some(c => c === pkg.identifier || c === pkg.product?.identifier)) {
                    packageMatch = pkg;
                    break;
                  }
                }
              }
              if (packageMatch) break;
            }
          }
        } catch (offErr) {
          console.warn('[RevenueCat] Offerings lookup error:', offErr);
        }
      }

      // If we have an Offerings package, purchase via purchasePackage
      if (packageMatch) {
        console.log(`[RevenueCat] Purchasing via Offerings package: ${packageMatch.identifier}`);
        const purchaseResult = await Purchases.purchasePackage({ aPackage: packageMatch });
        return {
          success: true,
          customerInfo: purchaseResult.customerInfo,
          transaction: purchaseResult.transaction,
          productIdentifier: packageMatch.product?.identifier || productIdentifier
        };
      }

      // If we have a StoreProduct, purchase via purchaseStoreProduct
      if (product) {
        console.log(`[RevenueCat] Launching purchaseStoreProduct for: ${product.identifier}`);
        const purchaseResult = await Purchases.purchaseStoreProduct({ product });
        return {
          success: true,
          customerInfo: purchaseResult.customerInfo,
          transaction: purchaseResult.transaction,
          productIdentifier: purchaseResult.productIdentifier || product.identifier || productIdentifier
        };
      }

      // If neither was found from Google Play Billing:
      console.error(`[RevenueCat] None of product candidates (${candidates.join(', ')}) resolved from Google Play.`);
      return {
        success: false,
        error: new Error(`Product (${productIdentifier}) not found in Google Play. (Checked aliases: ${candidates.join(', ')})`)
      };
    } catch (err) {
      if (err.userCancelled || err.code === 1 || (err.message && err.message.toLowerCase().includes('cancel'))) {
        return { success: false, cancelled: true };
      }
      console.error('[RevenueCat] Purchase execution error:', err);
      return { success: false, error: err };
    }
  },

  async restorePurchases() {
    if (!this.isNative || !this.purchasesInitialized) {
      return { success: false, reason: 'not_native' };
    }
    try {
      const { customerInfo } = await Purchases.restorePurchases();
      return { success: true, customerInfo };
    } catch (err) {
      return { success: false, error: err };
    }
  },

  async getCustomerInfo() {
    if (!this.isNative || !this.purchasesInitialized) return null;
    try {
      const { customerInfo } = await Purchases.getCustomerInfo();
      return customerInfo;
    } catch (err) {
      console.warn('[RevenueCat] getCustomerInfo error:', err);
      return null;
    }
  },

  async identifyUser(uid) {
    if (!uid) return false;
    const appUserID = String(uid);
    this._pendingUserId = appUserID;
    if (!this.isNative || !this.purchasesInitialized) {
      return false;
    }
    try {
      await Purchases.logIn({ appUserID });
      this._pendingUserId = null;
      return true;
    } catch (err) {
      console.warn('[RevenueCat] identifyUser error:', err);
      return false;
    }
  },

  async logoutUser() {
    this._pendingUserId = null;
    if (!this.isNative || !this.purchasesInitialized) return false;
    try {
      const anon = await Purchases.isAnonymous().catch(() => ({ isAnonymous: false }));
      if (anon && anon.isAnonymous) return true;
      await Purchases.logOut();
      return true;
    } catch (err) {
      console.warn('[RevenueCat] logoutUser error:', err);
      return false;
    }
  },

  haptic(pattern = 12) {
    try {
      if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return false;
      }
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        return !!navigator.vibrate(pattern);
      }
    } catch {}
    return false;
  }
};
