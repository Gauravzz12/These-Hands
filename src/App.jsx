import React, { useEffect } from 'react';
import { initGameEngine } from './game/gameEngine.js';
import { HAND_URI } from './game/handArt.js';

export default function App() {
  useEffect(() => {
    initGameEngine();

    if (typeof MutationObserver === 'undefined') return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const rafIds = new Map();
    const triggerPop = (el, cls) => {
      if (!el) return;
      const prevRaf = rafIds.get(el);
      if (prevRaf) cancelAnimationFrame(prevRaf);
      el.classList.remove(cls);
      const id = requestAnimationFrame(() => {
        rafIds.delete(el);
        el.classList.add(cls);
      });
      rafIds.set(el, id);
    };

    const targets = [
      { id: 'gemCount', targetId: 'gemPill', cls: 'hud-pop' },
      { id: 'hudEmbersCount', targetId: 'hudEmbersPill', cls: 'hud-pop' },
      { id: 'levelVal', targetId: 'levelPill', cls: 'hud-pop' },
      { id: 'comboTag', targetId: 'comboTag', cls: 'combo-pop' },
    ];

    const observers = [];
    for (const item of targets) {
      const src = document.getElementById(item.id);
      if (!src) continue;
      let lastVal = src.textContent || '';
      const obs = new MutationObserver(() => {
        const nextVal = src.textContent || '';
        if (nextVal === lastVal) return;
        lastVal = nextVal;
        if (!nextVal) return;
        const target = item.targetId === item.id ? src : document.getElementById(item.targetId);
        triggerPop(target, item.cls);
      });
      obs.observe(src, { childList: true, characterData: true, subtree: true });
      observers.push(obs);
    }

    return () => {
      observers.forEach((obs) => obs.disconnect());
      rafIds.forEach((id) => cancelAnimationFrame(id));
      rafIds.clear();
    };
  }, []);

  return (
    <>
<div id="bootShell" role="status" aria-label="Loading Idle Slapper">
      <div className="bs-kicker">[[ico:star]] ARCADE IDLE FIGHTER [[ico:star]]</div>
      <div className="bs-logo">IDLE<br /><span>SLAPPER</span></div>
      <img className="bs-hand" src={HAND_URI} alt="" />
      <div className="bs-bar"><i id="bsFill"></i></div>
      <div className="bs-pct" id="bsPct">0%</div>
      <div className="bs-tip" id="bsTip">Warming up the hands…</div>
    </div>
    
    <div id="app" data-screen="home">
      <header id="hud">
        <button className="home-btn" id="hudHomeBtn" aria-label="Back to home">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 11h2.7v9h5.3v-6h3v6h5.3v-9h2.7L12 3z" fill="currentColor"/></svg>
        </button>
        <div className="pill" id="coinPill" aria-label="Coins">
          <svg className="coin-ico" viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="coinGold" cx="0.35" cy="0.3" r="0.85"><stop offset="0" stopColor="#fff8c4"/><stop offset="0.45" stopColor="#ffdf4d"/><stop offset="1" stopColor="#f6ad1f"/></radialGradient></defs><circle cx="12" cy="12" r="9.3" fill="url(#coinGold)" stroke="#652b00" strokeWidth="1.9"/><circle cx="12" cy="12" r="6.9" fill="#ffcf3d" stroke="#c47f0a" strokeWidth="1"/><path d="M12.0 8.6L12.9 11.1L15.5 11.2L13.4 12.8L14.2 15.3L12.0 13.8L9.8 15.3L10.6 12.8L8.5 11.2L11.1 11.1z" fill="#fff3ae" stroke="#a16207" strokeWidth="0.9" strokeLinejoin="round"/><ellipse cx="8.4" cy="7.4" rx="3.2" ry="1.9" fill="#ffffff" opacity="0.55" transform="rotate(-32 8.4 7.4)"/><path d="M19.4 1.9l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="#ffffff" stroke="#d97706" strokeWidth="0.6" strokeLinejoin="round"/></svg>
          <span id="coinCount">0</span><span id="pendingCoinChip" style={{display:'none'}}></span>
        </div>
        <div className="pill gem" id="gemPill" aria-label="Gems">
          <svg className="gem-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10l4 6-9 12L3 9l4-6z" fill="#29b7d8"/><path d="M7 3h10l-1.6 2.4H8.6z" fill="#8fe9fb"/><path d="M7 3l1.6 2.4L5.8 9H3z" fill="#5fd7f2"/><path d="M17 3l4 6h-2.8L15.4 5.4z" fill="#1aa8cc"/><path d="M8.6 5.4h6.8L18.2 9H5.8z" fill="#cdf6ff"/><path d="M5.8 9h3.8L12 21z" fill="#17a2c6"/><path d="M9.6 9h4.8L12 21z" fill="#79e2f7"/><path d="M14.4 9h3.8L12 21z" fill="#0d84a8"/><path d="M3 9h18M9.6 9l2.4 12M14.4 9L12 21M5.8 9L7 3M18.2 9L17 3" fill="none" stroke="#0b4f63" strokeWidth="0.7" opacity="0.5"/><path d="M9.6 6.1h2.3l-.8 2H9z" fill="#ffffff" opacity="0.85"/><path d="M7 3h10l4 6-9 12L3 9l4-6z" fill="none" stroke="#0b4f63" strokeWidth="1.6" strokeLinejoin="round"/><path d="M20.7 1.3l.55 1.45L22.7 3.3l-1.45.55L20.7 5.3l-.55-1.45L18.7 3.3l1.45-.55z" fill="#ffffff" stroke="#0e7ea3" strokeWidth="0.5" strokeLinejoin="round"/></svg>
          <span id="gemCount">0</span>
        </div>
        <div className="pill embers" id="hudEmbersPill" aria-label="Soul Embers" style={{'display': 'none'}}>
          <span className="ember-ico" aria-hidden="true">[[ico:flame]]</span>
          <span id="hudEmbersCount">0</span>
        </div>
        <div className="pill level" id="levelPill" aria-label="Player level">LV <span id="levelVal">1</span></div>
        <button className="icon-btn" id="soundBtn" aria-label="Toggle sound">
          <svg viewBox="0 0 24 24" id="soundIco" aria-hidden="true"><path d="M4 9v6h4l6 5V4L8 9H4z" fill="currentColor"/><path className="wave" d="M16.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path className="wave" d="M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
        </button>
      </header>

      <main id="pages">
      <section id="pageHome" className="page active" aria-label="Home">
        <div id="saveNotice" style={{'display': 'none'}} role="status" title="Tap to dismiss">Save data was corrupted — started fresh. Backup kept.<span className="sn-x" aria-hidden="true">[[ico:x]]</span></div>
        <div id="skinNotice" style={{'display': 'none'}} role="status" title="Tap to dismiss"><span className="sn-ico" aria-hidden="true">[[ico:party]]</span><div className="sn-msg"></div><span className="sn-x" aria-hidden="true">[[ico:x]]</span></div>
        <div id="storageNotice" style={{'display': 'none'}} role="status" title="Tap to dismiss">Saving unavailable in this browser context — progress won't persist here.<span className="sn-x" aria-hidden="true">[[ico:x]]</span></div>
        
        <div className="hub-stage" id="hubStage">
          <button type="button" className="hub-account-pill" id="hubAccountPill" aria-label="Cloud save and Google account">
            <span className="hap-dot" aria-hidden="true"></span>
            <span className="hap-label" id="hubAccountLabel">GUEST · LOCAL</span>
          </button>
          <div className="hub-wall"></div>
          <div className="hub-floor"></div>
          <div className="hub-rug"></div>
          <span className="hub-spark s1"></span><span className="hub-spark s2"></span><span className="hub-spark s3"></span><span className="hub-spark s4"></span><span className="hub-spark s5"></span>
          <span className="hub-coin c1"></span><span className="hub-coin c2"></span><span className="hub-coin c3"></span>
          <div className="hub-guest-wrap" id="hubGuestWrap">
            <img id="hubGuest" alt="" />
            <div className="hub-podium"></div>
          </div>
          <div className="hub-burst" id="hubBurst"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.6 7.2L22 9.3l-5.8 4.9L18 22l-6-4.6L6 22l1.8-7.8L2 9.3l7.4-1.1L12 1z" fill="currentColor"/></svg></div>
          <div className="hub-guest-cap" id="hubGuestCap"><span className="cap-k">NEXT TARGET</span>TRAINING DUMMY</div>
          <div className="hub-hand-wrap left"><img id="hubHandL" src="data:," alt="" /></div>
          <div className="hub-hand-wrap right"><img id="hubHandR" src="data:," alt="" /></div>

          <div className="hub-side-boosters hub-side-left" id="hubSideLeft">
            <div className="booster-slot">
              <button className="booster-circle-btn chest" id="hubChestBtn" type="button" aria-label="Open 7-Day Daily Rewards">
                <span className="b-ico">[[ico:gift]]</span>
                <span className="b-mult" id="hubChestDay">7-DAY</span>
                <span className="b-ad-badge ready" id="hubChestBadge" style={{ display: 'none' }}>!</span>
              </button>
              <div className="b-name">REWARDS</div>
              <div className="b-timer" id="hubChestTimer">DAILY</div>
            </div>

            <div className="booster-slot">
              <button className="booster-circle-btn quests" id="hubQuestsBtn" data-goto="quests" type="button" aria-label="Open Daily Quests">
                <span className="b-ico">[[ico:scroll]]</span>
                <span className="b-mult">DAILY</span>
                <span className="b-ad-badge ready" id="hubQuestBadge" style={{ display: 'none' }}>0</span>
              </button>
              <div className="b-name">QUESTS</div>
              <div className="b-timer" id="hubQuestsSub">LOCKED</div>
            </div>

            <button className="hub-remove-ads-pill" id="hubRemoveAdsBtn" type="button" aria-label="Remove Ads">
              <span className="hra-ico">[[ico:ban]]</span>
              <span className="hra-txt">
                <span className="hra-t" id="hubRemoveAdsSub">NO ADS</span>
                <span className="hra-p" id="hubRemoveAdsPrice">₹199</span>
              </span>
            </button>
          </div>

          <div className="hub-side-boosters hub-side-right" id="hubSideBoosters">
            <div className="booster-slot">
              <button className="booster-circle-btn coin" id="boostCoinBtn" type="button" aria-label="Watch Ad for 10 min 2x Coins">
                <span className="b-ring-svg-wrap">
                  <svg viewBox="0 0 54 54" className="b-ring-svg">
                    <circle className="b-ring-bg" cx="27" cy="27" r="23" />
                    <circle className="b-ring-fill" id="boostCoinRing" cx="27" cy="27" r="23" />
                  </svg>
                </span>
                <span className="b-ico">[[ico:bag]]</span>
                <span className="b-mult">2x</span>
                <span className="b-ad-badge">AD</span>
              </button>
              <div className="b-name">2x COINS</div>
              <div className="b-timer" id="boostCoinTimer">WATCH AD</div>
            </div>

            <div className="booster-slot">
              <button className="booster-circle-btn dmg" id="boostDmgBtn" type="button" aria-label="Watch Ad for 2X Damage (5 fight wins or 8 fights)">
                <span className="b-ring-svg-wrap">
                  <svg viewBox="0 0 54 54" className="b-ring-svg">
                    <circle className="b-ring-bg" cx="27" cy="27" r="23" />
                    <circle className="b-ring-fill" id="boostDmgRing" cx="27" cy="27" r="23" />
                  </svg>
                </span>
                <span className="b-ico">[[ico:burst]]</span>
                <span className="b-mult">2X</span>
                <span className="b-ad-badge">AD</span>
              </button>
              <div className="b-name">2X DAMAGE</div>
              <div className="b-timer" id="boostDmgTimer">WATCH AD</div>
            </div>
          </div>
        </div>

        <div className="hub-content">
          <button type="button" className="hub-goal-banner" id="hubGoalBanner" style={{ display: 'none' }}>
            <div className="hgb-left">
              <span className="hgb-kicker" id="hubGoalKicker">[[ico:target]] NEXT GOAL</span>
              <span className="hgb-text" id="hubGoalText">Keep fighting to upgrade!</span>
            </div>
            <span className="hgb-pip" id="hubGoalPip">[[ico:dot-green]] READY</span>
          </button>
          <button className="hub-battle-cta" data-goto="battle" id="hubBattleCta">
            <span className="hbc-ico">
              <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M7 3 4 6l4 4 3-3-4-4zm10 0-4 4 3 3 4-4-3-3zM5 13c-1.2 1.5-2 3.4-2 5 1.9-.1 3.6-.8 5-2l-3-3zm14 0-3 3c1.4 1.2 3.1 1.9 5 2-.1-1.6-.8-3.5-2-5zM12 8l-2.5 2.5L12 13l2.5-2.5L12 8z" fill="currentColor"/></svg>
            </span>
            <span className="hbc-text">
              <span className="hbc-title">BATTLE</span>
              <span className="hbc-sub" id="hubBattleSub">VS TRAINING DUMMY</span>
            </span>
            <span className="hbc-arrow">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </span>
          </button>
          <div id="hubActiveStrip" className="hub-active-strip" style={{ display: 'none' }} aria-label="Active boosts and progress"></div>
          <button type="button" className="hub-all-modes" data-goto="modes" aria-label="Open all special modes">
            <span className="ham-ico">[[ico:gamepad]]</span>
            <span className="ham-txt"><span className="ham-title">ALL MODES</span><span className="ham-sub">DAILY · PRIZE · BLITZ · VAULT · WORLDS</span></span>
            <span className="ham-arrow">›</span>
          </button>

          <div className="notif-prompt-banner" id="notifPromptBanner" style={{ display: 'none' }} role="region" aria-label="Enable reminders">
            <div className="npb-ico" aria-hidden="true">[[ico:bell]]</div>
            <div className="npb-text">
              <div className="npb-title">NEVER MISS REWARDS</div>
              <div className="npb-sub" id="notifPromptSub">Get alerts when Daily Chest, Quests, or Vault charges refill.</div>
            </div>
            <div className="npb-actions">
              <button type="button" className="npb-btn yes" id="notifPromptYes">ENABLE</button>
              <button type="button" className="npb-btn no" id="notifPromptNo">LATER</button>
            </div>
          </div>

          <div id="chestCard" className="chest-card-wrap chest-banner" style={{'display': 'none'}} role="region" aria-label="Daily rewards banner"></div>

          <button type="button" className="hub-card ascend-card mode-card mode-ascension" id="hubAscendCard" style={{ display: 'none' }}>
            <span className="hc-ico gold">[[ico:dragon]]</span>
            <span className="hc-main">
              <span className="hc-tag">PRESTIGE</span><span className="hc-title" id="hubAscendTitle">DRAGON ASCENSION</span>
              <span className="hc-sub" id="hubAscendSub">ASCEND FOR +35% DMG, +25% COINS &amp; +10 [[ico:gem]]</span>
            </span>
          </button>

          <div className="hub-stats-card" id="hubStatsCard" data-goto="awards" style={{ cursor: 'pointer' }}>
            <div className="hsc-head">
              <span className="hsc-title">
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style={{ verticalAlign: 'middle', marginRight: '6px' }}>
                  <path d="M12 2l2.4 7.2L22 9.3l-5.8 4.9 1.8 7.8L12 17.5 5.9 22l1.8-7.8L2 9.3l7.6-.1L12 2z" fill="#f59e0b"/>
                </svg>
                HERO RECORD
                <span className="hsc-claim-pill" id="hscClaimPill" style={{ display: 'none' }}>[[ico:gift]] CLAIM</span>
              </span>
              <span className="hsc-badge" id="hscBadge">ROOKIE SLAPPER</span>
            </div>
            <div className="hsc-row">
              <div className="hsc-stat">
                <span className="hsc-val" id="hscKills">0</span>
                <span className="hsc-lbl">KNOCKOUTS</span>
              </div>
              <div className="hsc-stat">
                <span className="hsc-val" id="hscSlaps">0</span>
                <span className="hsc-lbl">TOTAL SLAPS</span>
              </div>
              <div className="hsc-stat">
                <span className="hsc-val" id="hscCombo">0</span>
                <span className="hsc-lbl">BEST COMBO</span>
              </div>
              <div className="hsc-stat">
                <span className="hsc-val" id="hscCoins">0</span>
                <span className="hsc-lbl">COINS WON</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'none' }} aria-hidden="true">
            <span id="hubCoinCount">0</span>
            <span id="hubGemCount">0</span>
            <span id="hubLevelVal">1</span>
            <span id="hubTestTag"></span>
            <span id="hubDoneTag"></span>
            <span id="hubDragonTag"></span>
            <span id="hubSpecSub"></span>
            <span id="hubAwardsSub"></span>
            <span id="hubSettingsSub"></span>
            <span id="hubHelpSub"></span>
          </div>
        </div>
      </section>

      <section id="pageModes" className="page" aria-label="Special Modes">
        <div className="modes-head">
          <div className="modes-title">[[ico:gamepad]] SPECIAL MODES</div>
          <div className="modes-sub">DAILY GEMS · PRIZES · VAULT WINS</div>
        </div>
        <div className="hub-content modes-content">
          <button className="hub-card challenge-featured mode-card mode-daily" id="hubChallengeCard" type="button" data-game="whack">
            <img className="hub-daily-art" id="hubDailyArt" src="/minigames/mole.webp" alt=""/>
            <img className="hub-daily-art2" id="hubDailyArt2" src="/minigames/mallet.webp" alt=""/>
            <span className="hc-main">
              <span className="hub-daily-kicker">[[ico:gamepad]] TODAY'S MINI-GAME</span>
              <span className="hub-mode-badge mode-new-badge" id="hubChallengeBadge" style={{'display': 'none'}}>DAILY</span>
              <span className="hc-title" id="hubDailyTitle">WHACK-A-MOLE</span>
              <span className="hc-identity" id="hubDailyHow">Whack moles · dodge the bombs!</span>
              <span className="hub-daily-chips"><span id="hubDailyChipTime">[[ico:timer]] 30s</span><span>[[ico:gem]] UP TO +10</span><span id="hubDailyChipTry">[[ico:ticket]] 1 FREE TRY</span><span id="hubDailyChipStreak" style={{ display: 'none' }}>[[ico:flame]] 0d</span></span>
              <span className="hc-sub" id="hubChallengeSub">DEFEAT THE MONKEY (#10) TO UNLOCK</span>
              <span className="hc-status" id="hubChallengeStatus" style={{ display: 'none' }}></span>
              <span role="button" tabIndex={0} className="hc-refill-btn" id="hubChallengeRefill" style={{ display: 'none' }}>[[ico:clapper]] RETRY · AD</span>
            </span>
            <span className="hc-banner" id="hubChallengeBanner" style={{ display: 'none' }}><span className="hc-banner-play">[[ico:play]]</span> PLAY</span>
          </button>

          <div className="hub-grid hub-modes-grid">
            <button className="hub-card mode-card mode-prize" id="hubPrizeCard" type="button">
              <span className="hc-ico blue"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 2 4 6.5v5.5c0 5.1 3.4 9.7 8 11 4.6-1.3 8-5.9 8-11V6.5L12 2zm0 4.2 3.2 4.6-3.2 4.7-3.2-4.7L12 6.2z" fill="currentColor"/></svg></span>
              <span className="hc-main">
                <span className="hub-mode-badge mode-new-badge" id="hubPrizeBadge" style={{'display': 'none'}}>NEW</span>
                <span className="hc-title">PRIZE FIGHT</span>
                <span className="hc-identity">HOW MUCH you risk: heal vs pot · cash out or bust</span>
              
                <span className="hc-sub" id="hubPrizeSub">DEFEAT THE MONKEY (#10) TO UNLOCK</span>
                <span className="hc-status" id="hubPrizeStatus" style={{ display: 'none' }}></span>
                <span role="button" tabIndex={0} className="hc-refill-btn" id="hubPrizeRefill" style={{ display: 'none' }}>[[ico:clapper]] REFILL · AD</span>
              </span>
              <span className="hc-banner" id="hubPrizeBanner" style={{ display: 'none' }}><span className="hc-banner-play">[[ico:play]]</span> ACTIVE</span>
            </button>


            <button className="hub-card feature gold mode-card mode-blitz" id="hubBlitzCard" type="button">
              <img className="hc-img" src="/fx/mode-blitz.webp" alt=""/>
              <span className="hc-main">
                <span className="hub-mode-badge" id="hubBlitzBadge">NEW</span>
                <span className="hc-title">GOLDEN BLITZ</span>
                <span className="hc-identity">20s damage race · tier rewards, no foe</span>
              
                <span className="hc-sub" id="hubBlitzSub">DEFEAT THE MONKEY (#10) TO UNLOCK</span>
                <span className="hc-status" id="hubBlitzStatus" style={{ display: 'none' }}></span>
                <span role="button" tabIndex={0} className="hc-refill-btn" id="hubBlitzRefill" style={{ display: 'none' }}>[[ico:clapper]] REFILL · AD</span>
              </span>
              <span className="hc-banner" id="hubBlitzBanner" style={{ display: 'none' }}><span className="hc-banner-play">[[ico:play]]</span> ACTIVE</span>
            </button>

            <button className="hub-card mode-card mode-vault" id="hubPlinkoCard" type="button">
              <span className="hc-ico gold"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="5.5" r="2.6" fill="currentColor"/><circle cx="7.5" cy="11.5" r="1.4" fill="currentColor"/><circle cx="16.5" cy="11.5" r="1.4" fill="currentColor"/><circle cx="12" cy="15.5" r="1.4" fill="currentColor"/><rect x="4" y="18.5" width="4.5" height="3.5" rx="1" fill="currentColor"/><rect x="9.75" y="18.5" width="4.5" height="3.5" rx="1" fill="currentColor"/><rect x="15.5" y="18.5" width="4.5" height="3.5" rx="1" fill="currentColor"/></svg></span>
              <span className="hc-main">
                <span className="hub-mode-badge mode-new-badge" id="hubPlinkoBadge" style={{'display': 'none'}}>NEW</span>
                <span className="hc-title">VAULT ARCADE<span className="va-3games-pill hub">4 GAMES</span></span>
                <span className="hc-identity">Bet coins · win big</span>
              
                <span className="hc-vault-chips" aria-label="Plinko, Slap Mines, Slap Crash and Slap Dice">
                  <span className="hc-vault-chip plinko">[[ico:coin]] PLINKO</span>
                  <span className="hc-vault-chip mines">[[ico:bomb]] MINES</span>
                  <span className="hc-vault-chip crash">[[ico:rocket]] CRASH</span>
                  <span className="hc-vault-chip dice">[[ico:dice]] DICE</span>
                </span>
                <span className="hc-sub" id="hubPlinkoSub">DEFEAT THE MONKEY (#10) TO UNLOCK</span>
                <span className="hc-status" id="hubPlinkoStatus" style={{ display: 'none' }}></span>
                <span role="button" tabIndex={0} className="hc-refill-btn" id="hubPlinkoRefill" style={{ display: 'none' }}>[[ico:clapper]] REFILL · AD</span>
              </span>
              <span className="hc-banner" id="hubPlinkoBanner" style={{ display: 'none' }}><span className="hc-banner-play">[[ico:play]]</span> ACTIVE</span>
            </button>

            <button className="hub-card worlds-card mode-card mode-worlds" id="hubWorldsCard" type="button">
              <span className="hc-ico purple"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.9 4.1a8 8 0 0 1 1 3.4h-3.1a13.6 13.6 0 0 0-1.3-3.9c.5-.3 1.1-.5 1.7-.7.6.3 1.2.7 1.7 1.2zM12 4.1c.7 1 1.3 2.4 1.6 4h-3.2c.3-1.6.9-3 1.6-4zM7.1 6.1c.5-.5 1.1-.9 1.7-1.2.6.2 1.2.4 1.7.7A13.6 13.6 0 0 0 9.2 9.5H6.1a8 8 0 0 1 1-3.4zM4.3 11.5h4.5c0 1.7.2 3.3.7 4.7a8.1 8.1 0 0 1-5.2-4.7zm0 2h5.2a8.1 8.1 0 0 1-2.4 3.4 10.6 10.6 0 0 1-.8-3.4H4.3zm7.7 6.4c-.7-1-1.3-2.4-1.6-4h3.2c-.3 1.6-.9 3-1.6 4zm-1.9-6.4h3.8c-.1 1.4-.3 2.6-.6 3.6h-2.6c-.3-1-.5-2.2-.6-3.6zm1.9-1.9h-3.8c.1-1.4.3-2.6.6-3.6h2.6c.3 1 .5 2.2.6 3.6zm4.9 5.3a8.1 8.1 0 0 1-2.4-3.4h5.2a8.1 8.1 0 0 1-2.8 3.4zm.9-3.4a10.6 10.6 0 0 1-.8 3.4h-2c.5-1.4.7-3 .7-4.7h4.5a8 8 0 0 1-2.4 2.1z" fill="currentColor" transform="scale(0.92) translate(1,1)"/></svg></span>
              <span className="hc-main">
                <span className="hc-tag">[[ico:sparkles]] REALMS</span><span className="hc-title">WORLDS</span>
                <span className="hc-sub" id="hubWorldsSub">COMPLETE CAMPAIGN TO OPEN</span>
                <span className="hc-status" id="hubWorldsStatus" style={{ display: 'none' }}></span>
              </span>
              <span className="hc-banner" id="hubWorldsBanner" style={{ display: 'none' }}><span className="hc-banner-play">[[ico:play]]</span> ACTIVE</span>
            </button>
          </div>

          <button className="hub-card feature mode-card mode-finisher" id="hubFinishersCard" type="button" data-goto="finishers">
            <img className="hc-img" src="/fx/finisher-icon.webp" alt=""/>
            <span className="hc-main">
              <span className="hub-mode-badge mode-new-badge" id="hubFinishersBadge" style={{'display': 'none'}}>NEW</span>
              <span className="hc-title">FINISHERS</span>
              <span className="hc-sub" id="hubFinishersSub">BOSS KOs PAY +20% · FIRST [[ico:gem]] 300 · OTHERS [[ico:gem]] 900</span>
            </span>
          </button>


          <div className="hub-p4-strip" id="hubEventsRow">
            <button type="button" className="hub-p4-btn event" id="hubEventBtn" style={{ display: 'none' }}>
              <span className="hp4-ico" id="hubEventIco">[[ico:party]]</span>
              <span className="hp4-txt">
                <span className="hp4-title" id="hubEventTitle">SPECIAL EVENT</span>
                <span className="hp4-sub" id="hubEventSub">[[ico:ticket]] 0 TOKENS</span>
              </span>
            </button>
            <button type="button" className="hub-p4-btn ranks" id="hubLeaderboardBtn">
              <span className="hp4-ico">[[ico:trophy]]</span>
              <span className="hp4-txt">
                <span className="hp4-title">LEADERBOARD</span>
                <span className="hp4-sub" id="hubLbSub">PRIZE FIGHT &amp; BLITZ</span>
              </span>
            </button>
          </div>

        </div>
      </section>

      <section id="pageBattle" className="page" aria-label="Battle">
      <div id="enemyBar">
        <div id="enemyName">Training Dummy</div>
        <div id="enemyMeta"></div>
        <div id="hpTrack"><div id="hpFill"></div><span id="hpText"></span><span id="bossMark"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M3 18h18l-1.5-9L14 13l-2-6-2 6-5.5-4L3 18zm0 2.2h18V22H3v-1.8z" fill="currentColor"/></svg></span></div>
        <div id="atkRow" style={{'display': 'none'}} aria-hidden="true">
          <span className="atk-lbl">[[ico:swords]] SWING</span>
          <div id="atkTrack"><div id="atkFill"></div></div>
          <span id="atkTime">4.2s</span>
        </div>
        <div id="starLiveHud" aria-live="polite" style={{'display': 'none'}}></div>
      </div>


      <div id="stageWrap">
        <canvas id="game"></canvas>
        <div id="manualHint" style={{'display': 'none'}}>[[ico:tap]] TAP A HAND TO SLAP!</div>
        <div id="perfectDemo" style={{'display': 'none'}}>
          <div className="pd-top">
            <span className="pd-kicker" id="perfectDemoKicker">PERFECT SLAP GUIDE</span>
            <span className="pd-count" id="perfectDemoCount"></span>
          </div>
          <div className="pd-steps" id="perfectDemoSteps" aria-hidden="true">
            <span data-pds="1">1 TAP</span>
            <span data-pds="2">2 WAIT</span>
            <span data-pds="3">3 FLASH!</span>
          </div>
          <div className="pd-title" id="perfectDemoText"></div>
          <div className="pd-sub" id="perfectDemoSub"></div>
          <div className="pd-bar" aria-hidden="true"><i id="perfectDemoBarFill"></i><span className="pd-zone"></span></div>
          <button id="perfectDemoExit" style={{'display': 'none'}} type="button" aria-label="Exit practice">[[ico:x]] DONE / EXIT</button>
        </div>
        <div id="slapBarrage" style={{'display': 'none'}} role="button" aria-label="Slap Barrage, tap as fast as you can">
          <div className="sb-title">[[ico:timer]] TIME STOP — TAP! TAP! TAP!</div>
          <div className="sb-stats"><span id="sbTime">5.0s</span><span id="sbTaps">0 SLAPS</span><span id="sbDmg">0 DMG</span></div>
          <div className="sb-bar" aria-hidden="true"><i id="sbBarFill"></i></div>
        </div>
        <button id="handBtnL" className="hand-zone left" type="button" aria-label="Slap with left hand"></button>
        <button id="handBtnR" className="hand-zone right" type="button" aria-label="Slap with right hand"></button>
        <div id="fightLoader" className="fight-loader" role="status" aria-label="Loading next fight">
          <div className="fl-card">
            <div className="fl-title">NEXT CHALLENGER</div>
            <div className="fl-dots"><span></span><span></span><span></span></div>
            <div className="fl-sub">SHARPENING THE SLAP…</div>
          </div>
        </div>
        <div id="stageHudTop">
          <div id="stageHudHeader">
            <div id="stageTopRow">
              <div className="stage-top-left">
                <div id="comboTag"></div>
                <button id="autoFarmPill" className="auto-farm-pill" type="button" style={{'display': 'none'}} aria-label="Auto-Farm active, tap to stop">[[ico:repeat]] AUTO-FARM · ON</button>
              </div>
              <div id="modeHud" style={{'display': 'none'}}></div>
              <div className="stage-top-right">
                <div id="fightTimer" style={{'display': 'none'}} aria-label="Fight time remaining"></div>
                <button id="blitzTiersBtn" type="button" style={{'display': 'none'}}>[[ico:trophy]] TIERS ▾</button>
              </div>
            </div>
            <div id="fxChips" aria-live="polite"></div>
            <div id="bossWarn" role="alert"></div>
            <div id="stageBanner" aria-live="polite" style={{'display': 'none'}}></div>
          </div>
          <div id="stageLeftFeed">
            <div id="guardHud" style={{'display': 'none'}} aria-live="polite"></div>
          </div>
        </div>
        <div id="parryCallout" aria-hidden="true"></div>
        <div id="pauseOverlay" style={{'display': 'none'}} role="dialog" aria-label="Fight paused">
          <div className="po-card">
            <div className="po-badge">[[ico:pause]] PAUSED</div>
            <div className="po-sub">Slaps &amp; enemy attacks are on hold.</div>
            <div className="po-fx">
              <div className="po-fx-title">[[ico:sparkles]] ACTIVE EFFECTS</div>
              <div id="pauseFxList" className="po-fx-list"></div>
            </div>
            <div className="po-fx" id="pauseLogBlock">
              <div className="po-fx-title">[[ico:scroll]] COMBAT LOG</div>
              <div id="pauseCombatLog" className="po-log-list"><div className="po-fx-none">No combat events yet</div></div>
            </div>
            <div className="po-fin" id="pauseFinBlock">
              <div className="po-fin-title">[[ico:burst]] FINISHER MOVE</div>
              <div className="po-fin-chips">
                <button className="fin-chip active" id="finChipSky" type="button">[[ico:wind]] FLY-OFF SLAP</button>
                <button className="fin-chip" id="finChipPancake" type="button">[[ico:hand]] GROUND SLAM</button>
                <button className="fin-chip" id="finChipPinball" type="button">[[ico:billiard]] PINBALL</button>
                <button className="fin-chip" id="finChipClap" type="button">[[ico:hand]] THE CLAP</button>
              </div>
            </div>
            <button className="ctl-btn po-row" id="pauseSlapModeBtn" type="button">[[ico:hand]] SLAP MODE · <span id="pauseSlapModeState">MANUAL</span></button>
            <button className="ctl-btn po-row" id="pauseAutoBtn" type="button" aria-pressed="false">[[ico:bolt]] AUTO BATTLE · <span id="pauseAutoState">OFF</span></button>
            <button className="ctl-btn po-row" id="pauseStagesBtn" type="button">[[ico:clipboard]] STAGE SELECT</button>
            <button className="ctl-btn po-resume" id="pauseResumeBtn" type="button">[[ico:play]] RESUME</button>
          </div>
        </div>
        <div id="finPrompt" style={{'display': 'none'}} role="dialog" aria-label="Finisher prompt">
          <button id="finSkip" type="button" aria-label="Skip finisher">[[ico:x]]</button>
          <button id="finBtn" type="button">[[ico:burst]] FINISH!</button>
          <div id="finBonusTag">[[ico:coin]] +20% COINS</div>
          <div id="finTimer"><div id="finTimerFill"></div></div>
        </div>
        <div id="blitzTiersPanel" style={{'display': 'none'}}></div>
        <div id="circleRail" style={{'display': 'none'}} aria-label="Battle actions">
          <div id="railSpecs"></div>
          <div className="rail-item" id="frenzyItem" style={{'display': 'none'}}>
            <button id="frenzyCircle" className="rail-circle" type="button" aria-label="Trigger FRENZY">
              <span className="rc-ring" aria-hidden="true"></span>
              <span className="rc-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M13 2 4.5 13.5H11L9.8 22 19 10h-6.5L13 2z" fill="#ffb03a"/></svg></span>
            </button>
            <span className="rc-sub" id="frenzySub"></span>
          </div>
          <div className="rail-item" id="procItem" style={{'display': 'none'}}>
            <div id="procCircle" className="rail-circle" role="img" aria-label="Skin power charge">
              <img id="procCircImg" alt="" />
            </div>
            <span className="rc-sub" id="procCircTxt"></span>
          </div>
        </div>
      </div>

      <div id="playerBar" aria-label="Your health">
        <svg className="heart-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C6 16.5 2.5 12.8 2.5 8.9 2.5 5.9 4.9 3.5 7.9 3.5c1.7 0 3.2.8 4.1 2.1.9-1.3 2.4-2.1 4.1-2.1 3 0 5.4 2.4 5.4 5.4 0 3.9-3.5 7.6-9.5 12.1z" fill="#d63c30" stroke="#8f1f16" strokeWidth="1.4"/></svg>
        <div id="playerTrack"><div id="playerFill"></div><span id="playerText"></span></div>
        <span id="precTag" className="prec-tag" style={{'display': 'none'}}></span>
        <span id="swTag" className="sw-tag" style={{'display': 'none'}}></span>
      </div>

      <section id="attrPanel" aria-label="Attributes">
        <div className="attr-head">
          <button id="attrToggle" aria-expanded="false" aria-controls="attrList">
            <span>ATTRIBUTES</span>
            <span className="cap" id="capNote"></span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <button id="levelUpBtn"></button>
          <button className="ctl-btn pause-btn" id="pauseBtn" type="button" aria-label="Pause or resume fight" aria-pressed="false">
            <span className="pause-ico" id="pauseIco">[[ico:pause]]</span>
            <span id="pauseLbl">PAUSE</span>
          </button>
        </div>
        <div className="qty-bar" data-qtybar><span className="qty-lbl">BUY</span><button type="button" data-qty="1" className="active">×1</button><button type="button" data-qty="5">×5</button><button type="button" data-qty="10">×10</button><button type="button" data-qty="max">MAX</button></div><div id="attrList"></div>
      </section>

      </section>

      <section id="pageAttrs" className="page" aria-label="Grow">
        <div className="sel-head">
          <button className="home-btn" data-goto="home" aria-label="Back to home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 11h2.7v9h5.3v-6h3v6h5.3v-9h2.7L12 3z" fill="currentColor"/></svg></button>
          <div>
            <div className="sel-title" id="attrsPageTitle">GROW STATS</div>
            <div className="sel-sub" id="attrsSub"></div>
            <div className="sel-sub buyable-line" id="attrsBuyableLine" style={{ display: 'none' }}></div>
          </div>
        </div>
        <div className="subtab-bar grow-subnav" id="attrsGrowNav" role="tablist" aria-label="Growth sections">
          <button type="button" className="subtab-btn active" data-growtab="power">[[ico:bolt]] POWER<span className="gtab-badge" data-gtab-badge style={{ display: 'none' }}>0</span></button>
          <button type="button" className="subtab-btn" data-growtab="build">[[ico:tools]] BUILD<span className="gtab-badge" data-gtab-badge style={{ display: 'none' }}>0</span></button>
        </div>
        <div id="attrsScroll">
          <div id="attrsMainPane">
            <div className="attrs-top">
              <div className="atop-line" id="attrsDps"></div>
              <div className="attrs-lu-row">
                <button id="attrsLevelUpBtn"></button>
                <div className="qty-bar" data-qtybar><button type="button" data-qty="1" className="active">×1</button><button type="button" data-qty="5">×5</button><button type="button" data-qty="10">×10</button><button type="button" data-qty="max">MAX</button></div>
              </div>
            </div>
            <div id="attrsList"></div>
          </div>
          <div id="perksMainPane" style={{ display: 'none' }}>
            <div id="perksHead"></div>
            <div id="perksIcons"></div>
            <div id="perksList"></div>
          </div>
        </div>
      </section>

      <section id="pageLevels" className="page" aria-label="Levels">
        <div className="sel-head">
          <button className="home-btn" data-goto="home" aria-label="Back to home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 11h2.7v9h5.3v-6h3v6h5.3v-9h2.7L12 3z" fill="currentColor"/></svg></button>
          <div>
            <div className="sel-title">STAGES</div>
            <div className="sel-sub" id="selProgress"></div>
          </div>
        </div>
        <div className="subtab-bar" role="tablist" aria-label="Stage mode">
          <button type="button" className="subtab-btn active" data-goto="levels">[[ico:swords]] CAMPAIGN (60)</button>
          <button type="button" className="subtab-btn" data-goto="worlds" id="levelsWorldsTab">[[ico:cyclone]] WORLDS (12)</button>
        </div>
        <div className="chap-bar" id="levelsChapterBar" aria-label="Jump to chapter"></div>
        <div id="selList"></div>
      </section>

      <section id="pageWorlds" className="page" aria-label="Worlds">
        <div className="sel-head">
          <button className="home-btn" data-goto="home" aria-label="Back to home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 11h2.7v9h5.3v-6h3v6h5.3v-9h2.7L12 3z" fill="currentColor"/></svg></button>
          <div>
            <div className="sel-title">WORLDS</div>
            <div className="sel-sub" id="worldsSub">BEYOND THE CAMPAIGN</div>
          </div>
        </div>
        <div className="subtab-bar" role="tablist" aria-label="Stage mode">
          <button type="button" className="subtab-btn" data-goto="levels">[[ico:swords]] CAMPAIGN (60)</button>
          <button type="button" className="subtab-btn active" data-goto="worlds">[[ico:cyclone]] WORLDS (12)</button>
        </div>
        <div id="worldsList"></div>
      </section>

      <section id="pageSanctuary" className="page" aria-label="Artifacts Sanctuary">
        <div className="sel-head">
          <button className="home-btn" data-goto="home" aria-label="Back to home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 11h2.7v9h5.3v-6h3v6h5.3v-9h2.7L12 3z" fill="currentColor"/></svg></button>
          <div>
            <div className="sel-title">EMBER SHOP</div>
            <div className="sel-sub" id="sanctuarySub">WORLD ARTS &amp; RELIC VAULT</div>
          </div>
        </div>
        <div className="subtab-bar" role="tablist" aria-label="Store mode">
          <button type="button" className="subtab-btn" data-goto="shop">[[ico:store]] BAZAAR</button>
          <button type="button" className="subtab-btn active" data-goto="sanctuary">[[ico:flame]] EMBER SHOP</button>
        </div>
        <div className="sanc-tabs" id="sancTabs" role="tablist" aria-label="Sanctuary sections">
          <button type="button" className="sanc-tab active" data-sanctab="arts" id="sancTabArts">[[ico:flame]] WORLD ARTS (0/8)</button>
          <button type="button" className="sanc-tab" data-sanctab="relics" id="sancTabRelics">[[ico:cyclone]] RELIC VAULT (0/12)</button>
        </div>
        <div id="sanctuaryList"></div>
      </section>

      <section id="pageSkills" className="page" aria-label="Skill tree">
        <div className="sel-head">
          <button className="home-btn" data-goto="home" aria-label="Back to home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 11h2.7v9h5.3v-6h3v6h5.3v-9h2.7L12 3z" fill="currentColor"/></svg></button>
          <div>
            <div className="sel-title" id="skillsPageTitle">SKILL TREE</div>
            <div className="sel-sub" id="skillOwned"></div>
            <div className="sel-sub buyable-line" id="skillsBuyableLine" style={{ display: 'none' }}></div>
          </div>
        </div>
        <div className="subtab-bar grow-subnav" id="skillsGrowNav" role="tablist" aria-label="Growth sections">
          <button type="button" className="subtab-btn" data-growtab="power">[[ico:bolt]] POWER<span className="gtab-badge" data-gtab-badge style={{ display: 'none' }}>0</span></button>
          <button type="button" className="subtab-btn active" data-growtab="build">[[ico:tools]] BUILD<span className="gtab-badge" data-gtab-badge style={{ display: 'none' }}>0</span></button>
        </div>
        <div className="build-seg-bar" id="buildSegBar" role="tablist" aria-label="Build sections">
          <button type="button" className="build-seg-btn active" data-buildtab="tree">[[ico:tree]] TREE<span className="gtab-badge" data-btab-badge="tree" style={{ display: 'none' }}>0</span></button>
          <button type="button" className="build-seg-btn" data-buildtab="specials">[[ico:bolt]] SPECIALS<span className="gtab-badge" data-btab-badge="specials" style={{ display: 'none' }}>0</span></button>
          <button type="button" className="build-seg-btn" data-buildtab="finishers">[[ico:burst]] FINISHERS</button>
          <button type="button" className="build-seg-btn" data-buildtab="perks">[[ico:sparkles]] PERKS</button>
        </div>
        <div id="skillsScroll">
          <div id="skillTreeWrap"></div>
        </div>
        <div id="skillDetail"></div>
        <div id="specialsScroll" style={{ display: 'none' }}>
          <div id="specialsWrap">
            <div className="sel-sub" style={{'marginBottom': '8px'}} id="specSub">Unlocked by defeating bosses. Tap to upgrade.</div>
            <div id="specList"></div>
            <div className="pack-note" style={{'marginTop': '12px'}}>Each upgrade boosts damage and reduces cooldown down to max rank.</div>
          </div>
        </div>
        <div id="finishersScroll" style={{ display: 'none' }}>
          <div id="finishersWrap">
            <div className="sel-sub" style={{'marginBottom': '8px'}} id="finSub"></div>
            <div id="finList"></div>
            <div className="pack-note" style={{'marginTop': '12px'}}>Finishers trigger on boss &amp; mini-boss KOs in the campaign and worlds — never in Golden Blitz, Daily Challenge, or Prize Fight. Land one to earn +20% bonus coins for that fight!</div>
          </div>
        </div>
        <div id="buildPerksScroll" style={{ display: 'none' }}>
          <div id="buildPerksWrap">
            <div id="buildPerksHead" className="sel-sub" style={{ marginBottom: '8px', fontWeight: 900 }}></div>
            <div id="buildPerksList"></div>
          </div>
        </div>
      </section>

      <section id="pageAwards" className="page" aria-label="Awards and stats">
        <div className="sel-head">
          <button className="home-btn" data-goto="home" aria-label="Back to home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 11h2.7v9h5.3v-6h3v6h5.3v-9h2.7L12 3z" fill="currentColor"/></svg></button>
          <div>
            <div className="sel-title">AWARDS</div>
            <div className="sel-sub" id="awardsHeaderSub">ACHIEVEMENTS &amp; LIFETIME STATS</div>
          </div>
        </div>
        <div className="subtab-bar" id="awardsTabs" role="tablist" aria-label="Awards sections">
          <button type="button" className="subtab-btn active" data-awtab="ach">[[ico:trophy]] ACHIEVEMENTS</button>
          <button type="button" className="subtab-btn" data-awtab="stats">[[ico:chart]] LIFETIME STATS</button>
        </div>
        <div id="awardsScroll">
          <div id="awardsMilestonesBox" className="aw-milestones-box"></div>
          <div id="achTabPane">
            <div className="ach-head-row">
              <div className="aw-sec" id="achSecHead" style={{'margin': 0}}>ACHIEVEMENTS</div>
              <button id="claimAllAchBtn" className="claim-all-btn" style={{'display': 'none'}} aria-label="Claim all completed achievements">
                CLAIM ALL
              </button>
            </div>
            <div id="achList"></div>
          </div>
          <div id="statsTabPane" style={{ display: 'none' }}>
            <div className="aw-sec">[[ico:trophy]] MODE RECORDS</div>
            <div id="awardsRecordsGrid" className="aw-records-grid"></div>
            <div className="aw-sec" style={{ marginTop: '14px' }}>LIFETIME STATS (20)</div>
            <div id="statsGrid"></div>
          </div>
        </div>
      </section>

      <section id="pageQuests" className="page" aria-label="Daily quests">
        <div className="sel-head">
          <button className="home-btn" data-goto="home" aria-label="Back to home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 11h2.7v9h5.3v-6h3v6h5.3v-9h2.7L12 3z" fill="currentColor"/></svg></button>
          <div>
            <div className="sel-title" id="questsTitle">DAILY QUESTS</div>
            <div className="sel-sub" id="questsSub">FRESH QUESTS EVERY DAY</div>
          </div>
        </div>
        <div className="subtab-bar quest-subnav" id="questsSubNav" role="tablist" aria-label="Mission cadence">
          <button type="button" className="subtab-btn active" data-qtab="daily">[[ico:scroll]] DAILY</button>
          <button type="button" className="subtab-btn" data-qtab="weekly">[[ico:calendar]] WEEKLY</button>
        </div>
        <div id="questsScroll">
          <div className="quests-meta-bar" id="questsMetaBar">
            <span className="qm-reset" id="questsResetTxt">RESETS AT MIDNIGHT</span>
            <button type="button" className="claim-all-btn" id="claimAllQuestsBtn" style={{ display: 'none' }}>CLAIM ALL</button>
          </div>
          <div id="questList"></div>
          <div className="pack-note">Quest progress counts today's play only. Rewards land the moment you claim.</div>
        </div>
      </section>

      <section id="pageHelp" className="page" aria-label="How to play">
        <div className="sel-head">
          <button className="home-btn" data-goto="home" aria-label="Back to home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 11h2.7v9h5.3v-6h3v6h5.3v-9h2.7L12 3z" fill="currentColor"/></svg></button>
          <div>
            <div className="sel-title">HOW TO PLAY</div>
            <div className="sel-sub">THE RULES OF SLAPPING</div>
          </div>
        </div>
        <div id="helpScroll">
          <div className="help-card">
            <div className="help-h"><span>[[ico:fist]]</span> 1 · SLAPPING &amp; FRENZY</div>
            <ul className="help-bullets">
              <li><b>Manual Slaps:</b> Tap a hand to slap — it glows when ready. Alternate hands for combo; tap right as it flashes white for a Perfect slap (×1.5 damage, +1 combo; manual timing only — never in auto). Crits come from Crit Chance. Auto-Slap unlocks after Monkey (#10) — a guide pops up before your next fight.</li>
              <li><b>Frenzy Mode:</b> Land hits to charge the Frenzy ring (misses caused by enemy effects charge at half rate). Tap to unleash <b>+50% DMG &amp; +30% Speed</b> for 10s.</li>
            </ul>
          </div>
          <div className="help-card">
            <div className="help-h"><span>[[ico:chart]]</span> 2 · GROW ON THREE FRONTS</div>
            <ul className="help-bullets">
              <li><b>Attributes:</b> Permanent coin upgrades for Power, Speed, Crit, Defense &amp; Utility.</li>
              <li><b>Skill Tree:</b> Unlock <b>Second Hand</b> (#5) to double slap speed and <b>Precision Instinct</b> for glowing Weak Spots that hit for 2.5× on top of your crit multiplier.</li>
              <li><b>Level Perks:</b> Leveling up raises Max HP and grants passive combat perks (LV 2–50).</li>
            </ul>
          </div>
          <div className="help-card">
            <div className="help-h"><span>[[ico:map]]</span> 3 · STAGES, STARS &amp; HARD MODE</div>
            <ul className="help-bullets">
              <li><b>60 Campaign Foes:</b> Bosses guard each chapter pair and enrage below 40% HP.</li>
              <li><b>Clearance Stars:</b> Earn 1[[ico:star]]–3[[ico:star]] per stage for up to <b>1.3× Coin Multipliers</b> and Stage [[ico:gem]] rewards.</li>
              <li><b>[[ico:flame]] Hard Mode:</b> Complete a stage group to unlock tougher rematches for all its foes, paying bonus coins and Gems.</li>
            </ul>
          </div>
          <div className="help-card">
            <div className="help-h"><span>[[ico:bolt]]</span> 4 · SPECIALS &amp; HAND SKINS</div>
            <ul className="help-bullets">
              <li><b>Boss Specials:</b> Monkey (#10) drops Double Slap, Dark Knight (#20) drops Guard, Pharaoh (#40) drops Uppercut, completing the Campaign (#60) drops Restore Health, and finishing Asura Realm drops Slap Barrage (time stops 5s, tap fast to slap).</li>
              <li><b>Skins:</b> Visit <b>The Bazaar</b> to unlock hand skins with passive stats and a charged-slap special proc.</li>
            </ul>
          </div>
          <div className="help-card">
            <div className="help-h"><span>[[ico:gift]]</span> 5 · MODES, QUESTS &amp; WORLDS</div>
            <ul className="help-bullets">
              <li><b>Daily Rewards &amp; Challenge:</b> Clear #5 for the 7-Day Chest Calendar; clear #10 for Daily Challenge (pure Gems, strict duel conditions, ad-only retries), Daily Quests &amp; Golden Blitz.</li>
              <li><b>Prize Fight &amp; Vault Arcade:</b> Climb a level-scaled Prize Pot ladder (#10) or enter Vault Arcade (#15) for Plinko (8–16 rows, outer 850× jackpot), Slap Mines, Slap Crash, and Slap Dice played with your hand!</li>
              <li><b>Worlds &amp; Ember Shop:</b> Complete the Campaign (#60) to enter Asura &amp; Shadow Realms for Soul Embers &amp; Relics.</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="pageShop" className="page" aria-label="The Bazaar - Shop and Vault">
        <div className="sel-head shop-head">
          <button className="home-btn" data-goto="home" aria-label="Back to home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 11h2.7v9h5.3v-6h3v6h5.3v-9h2.7L12 3z" fill="currentColor"/></svg></button>
          <div>
            <div className="sel-title shop-title">THE BAZAAR</div>
            <div className="sel-sub" id="shopSub">VAULT · OFFERS · SKINS · PERKS</div>
          </div>
        </div>
        <div className="subtab-bar" id="shopModeBar" role="tablist" aria-label="Store mode">
          <button type="button" className="subtab-btn active" data-goto="shop">[[ico:store]] BAZAAR</button>
          <button type="button" className="subtab-btn" data-goto="sanctuary" id="shopSanctuaryTab">[[ico:flame]] EMBER SHOP</button>
        </div>
        <div className="shop-filter-bar" id="shopFilterBar" role="tablist">
          <button className="shop-filter-btn active" data-filter="all">[[ico:star]] FEATURED</button>
          <button className="shop-filter-btn" data-filter="skins">[[ico:glove]] SKINS</button>
          <button className="shop-filter-btn" data-filter="gems">[[ico:gem]] GEMS</button>
          <button className="shop-filter-btn" data-filter="coins">[[ico:coin]] COINS</button>
        </div>
        <div id="shopScroll">
          <div id="shopPromo"></div>
          <div id="shopGemVault"></div>
          <div id="shopBundles"></div>
          <div id="shopList"></div>
          <div id="shopFeatures"></div>
          <div id="shopPacks"></div>
          <div id="shopFooter">
            <button className="skin-btn restore-btn" id="restoreBtn">RESTORE PURCHASES</button>
            <div className="pack-note">Re-applies any one-time bundle, VIP pass, or permanent feature previously acquired.</div>
            <div className="shop-sandbox-tag">[[ico:shield]] GOOGLE PLAY &amp; REVENUECAT SECURE</div>
          </div>
        </div>
      </section>

      <section id="pageSettings" className="page" aria-label="Settings">
        <div className="sel-head">
          <button className="home-btn" data-goto="home" aria-label="Back to home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 11h2.7v9h5.3v-6h3v6h5.3v-9h2.7L12 3z" fill="currentColor"/></svg></button>
          <div>
            <div className="sel-title">SETTINGS</div>
            <div className="sel-sub">MUSIC · SOUND FX · SAVE DATA</div>
          </div>
        </div>
        <div id="settingsBody">
          <div className="set-sec-head">[[ico:sound]] AUDIO &amp; FEEDBACK</div>
          <div className="set-row">
            <div className="set-main"><div className="set-name">MUSIC</div><div className="set-desc">Background arcade soundtrack loops.</div></div>
            <button className="set-toggle" id="setMusicBtn" aria-pressed="true">ON</button>
          </div>
          <div className="set-row set-slider-row">
            <div className="set-top">
              <div className="set-name">MUSIC VOLUME</div>
              <div id="musicVolVal" style={{fontFamily: 'Bungee, Nunito, sans-serif', color: 'var(--gold-dark)', fontSize: '14px'}}>70%</div>
            </div>
            <input type="range" id="musicVolSlider" min="0" max="100" defaultValue="70" className="set-slider" aria-label="Music volume" />
          </div>
          <div className="set-row">
            <div className="set-main"><div className="set-name">SOUND FX</div><div className="set-desc">Slaps, coins, roars and menu clicks.</div></div>
            <button className="set-toggle" id="setSfxBtn" aria-pressed="true">ON</button>
          </div>
          <div className="set-row">
            <div className="set-main"><div className="set-name">HAPTICS</div><div className="set-desc">Tactile vibration on crits, KOs, finishers &amp; Vault drops.</div></div>
            <button type="button" className="set-toggle" id="setHapticsBtn" aria-pressed="true">ON</button>
          </div>

          <div className="set-sec-head">[[ico:book]] GUIDE &amp; WALKTHROUGH</div>
          <div className="set-row">
            <div className="set-main"><div className="set-name">HOW TO PLAY</div><div className="set-desc">Quick visual rules for slapping, frenzy, stars &amp; bosses.</div></div>
            <button className="set-toggle" data-goto="help">READ</button>
          </div>
          <div className="set-row">
            <div className="set-main"><div className="set-name">GUIDED TOUR</div><div className="set-desc">Replay the step-by-step Growth &amp; Skills spotlight.</div></div>
            <button className="set-toggle" id="tutReplayBtn">START</button>
          </div>
          <div className="set-row">
            <div className="set-main"><div className="set-name">[[ico:target]] PERFECT SLAP DEMO</div><div className="set-desc">Practice perfect timing — tap as the hand flashes white for ×1.5 damage. No rewards.</div></div>
            <button className="set-toggle" id="perfectDemoBtn">PRACTICE</button>
          </div>

          <div className="set-sec-head">[[ico:bell]] NOTIFICATIONS</div>
          <div className="set-row set-notif-card">
            <div className="set-notif-top">
              <div className="set-main"><div className="set-name">REMINDERS</div><div className="set-desc">Daily chest, quest resets, full mode charges &amp; 8h offline stash.</div></div>
              <button type="button" className="set-toggle" id="setNotifBtn" aria-pressed="true">ON</button>
            </div>
            <div className="notif-cat-row" id="notifCatRow">
              <button type="button" className="notif-cat-pill active" id="setNotifRewards" data-cat="rewards" aria-pressed="true">[[ico:gift]] CHESTS</button>
              <button type="button" className="notif-cat-pill active" id="setNotifModes" data-cat="modes" aria-pressed="true">[[ico:bolt]] MODES</button>
              <button type="button" className="notif-cat-pill active" id="setNotifEvents" data-cat="events" aria-pressed="true">[[ico:party]] EVENTS</button>
              <button type="button" className="notif-test-btn" id="setNotifTestBtn">TEST</button>
            </div>
            <div className="notif-preview-text" id="notifPreviewText">Quiet hours 22:00–08:00 · Reminders ready</div>
          </div>

          <div className="set-sec-head">[[ico:cloud]] ACCOUNT &amp; DATA</div>
          <div className="set-row set-cloud-card">
            <div className="set-cloud-head">
              <div className="set-main">
                <div className="set-name-row">
                  <span className="set-name">CLOUD SAVE</span>
                  <span className="cloud-account-badge" id="cloudAccountBadge">GUEST</span>
                </div>
                <div className="set-desc" id="cloudStatus">Progress lives on this device only.</div>
              </div>
            </div>
            <div className="set-cloud-actions" id="cloudActionsRow">
              <button type="button" className="set-toggle" id="cloudSyncBtn" style={{display: 'none'}}>SYNC</button>
              <button type="button" className="set-toggle cloud-google-btn" id="cloudGoogleBtn">SIGN IN WITH GOOGLE PLAY</button>
              <button type="button" className="set-toggle cloud-out-btn" id="cloudOutBtn" style={{display: 'none'}}>SIGN OUT</button>
              <button type="button" className="set-toggle cloud-switch-btn" id="cloudSwitchBtn" style={{display: 'none'}}>SWITCH ACCOUNT</button>
            </div>
            <div className="cloud-switch-guide" id="cloudSwitchGuide" style={{display: 'none'}}>
              <div className="cloud-switch-title">[[ico:shuffle]] SWITCH PLAY GAMES ACCOUNT</div>
              <div className="cloud-switch-text">Google doesn't let games switch accounts in-game — the account choice lives in Play Games settings, so the next step opens Settings. That's expected.</div>
              <ol className="cloud-switch-steps">
                <li>Tap <b>OPEN SETTINGS</b> below (you'll be signed out here first; this account's save stays kept).</li>
                <li>In settings: <b>Google → All services → Play Games → Sign in account → Idle Slapper → Change</b>, pick the other account.</li>
                <li>Come back to the game and tap <b>SIGN IN WITH GOOGLE PLAY</b> — that account's own save loads.</li>
              </ol>
              <div className="cloud-switch-actions">
                <button type="button" className="set-toggle cloud-switch-go" id="cloudSwitchGoBtn">OPEN SETTINGS</button>
                <button type="button" className="set-toggle cloud-switch-cancel" id="cloudSwitchCancelBtn">CANCEL</button>
              </div>
            </div>
          </div>
          <div className="set-row" id="privacyOptionsRow">
            <div className="set-main"><div className="set-name">[[ico:lock]] PRIVACY OPTIONS</div><div className="set-desc">Review or change your ad consent choices.</div></div>
            <button className="set-toggle" id="privacyOptionsBtn" type="button">OPEN</button>
          </div>
          <div className="set-row">
            <div className="set-main"><div className="set-name">[[ico:doc]] PRIVACY POLICY</div><div className="set-desc">What data the game uses and why.</div></div>
            <button className="set-toggle" id="privacyPolicyBtn" type="button">VIEW</button>
          </div>
          <div className="set-row danger">
            <div className="set-main"><div className="set-name">[[ico:trash]] DELETE MY DATA</div><div className="set-desc">Delete cloud save, leaderboard entries &amp; local progress permanently.</div></div>
            <button className="set-toggle danger-btn" id="deleteDataBtn" type="button">DELETE</button>
          </div>
          <div className="set-row">
            <div className="set-main"><div className="set-name">[[ico:bug]] DEBUG MODE</div><div className="set-desc">Full testing console — edit resources, build, stages, modes, combat &amp; saves.</div></div>
            <div className="dbg-row-btns">
              <button className="set-toggle" id="dbgOpenBtn" type="button">OPEN CONSOLE</button>
              <button className="set-toggle" id="dbgToggleBtn" aria-pressed="false">OFF</button>
            </div>
          </div>
          <div id="debugPanel" className="dbg-panel-grid" style={{'display': 'none'}}>
            <div className="dbg-toggles-row">
              <div className="set-row"><div className="set-main"><div className="set-name">GOD MODE</div></div><button className="set-toggle" id="dbgGodBtn" aria-pressed="false">OFF</button></div>
              <div className="set-row"><div className="set-main"><div className="set-name">TEST UNLOCK</div></div><button className="set-toggle" id="dbgTestBtn" aria-pressed="false">OFF</button></div>
            </div>
            <div className="dbg-actions-grid">
              <button className="set-toggle" id="dbgCoinsBtn">+1B COINS</button>
              <button className="set-toggle" id="dbgGemsBtn">+1K GEMS</button>
              <button className="set-toggle" id="dbgEmbersBtn">+100 EMBERS</button>
              <button className="set-toggle" id="dbgMaxBtn">MAX BUILD</button>
              <button className="set-toggle" id="dbgFight49Btn">[[ico:dragon]] DRAGON</button>
              <button className="set-toggle" id="dbgFightW05Btn">[[ico:ogre]] RAVANA</button>
              <button className="set-toggle" id="dbgFightW15Btn">[[ico:moon]] DARK SLAPPER</button>
            </div>
          </div>
          <div className="set-row danger">
            <div className="set-main"><div className="set-name">RESET SAVE</div><div className="set-desc">Wipe all progress, coins, gems, skills &amp; skins permanently.</div></div>
            <button className="set-toggle danger-btn" id="setResetBtn">RESET SAVE</button>
          </div>
          <div className="about-block">
            <div className="about-title" id="aboutTitle">IDLE SLAPPER</div>
            <div className="about-line" id="aboutVersion">Version 1.2</div>
            <div className="about-line" id="aboutStorage">Progress is stored on this device and backed up to your cloud save when signed in.</div>
            <div className="about-line">AdMob, RevenueCat &amp; Firebase privacy details are available in our Privacy Policy.</div>
          </div>
        </div>
      </section>

      <section id="pageRanks" className="page" aria-label="Leaderboard">
        <div className="sel-head ranks-head">
          <button className="home-btn" data-goto="home" aria-label="Back to home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 11h2.7v9h5.3v-6h3v6h5.3v-9h2.7L12 3z" fill="currentColor"/></svg></button>
          <span className="ranks-head-trophy" aria-hidden="true">[[ico:trophy]]</span>
          <div className="ranks-head-txt">
            <div className="sel-title">LEADERBOARD</div>
            <div className="sel-sub ranks-countdown" id="ranksHeaderSub">WEEKLY STANDINGS · RESETS MON 00:00</div>
          </div>
          <span className="ranks-sync-pill local" id="ranksSyncPill">LOCAL</span>
        </div>
        <div className="subtab-bar ranks-tabs" id="lbBoardTabs" role="tablist" aria-label="Leaderboard mode">
          <button type="button" className="subtab-btn active" data-lbtab="prize" role="tab" aria-selected="true">[[ico:slot]] PRIZE</button>
          <button type="button" className="subtab-btn" data-lbtab="blitz" role="tab" aria-selected="false">[[ico:bolt]] BLITZ</button>
        </div>
        <div id="ranksScroll">
          <div id="lbPrevRewardBanner" className="lb-prev-reward" style={{ display: 'none' }}></div>
          <div className="ranks-title-drawer" id="ranksTitleDrawer" style={{ display: 'none' }}>
            <div className="ranks-drawer-head">
              <span className="ranks-drawer-kicker">[[ico:pencil]] CUSTOMIZE YOUR IDENTITY</span>
              <span className="ranks-title-preview" id="lbTitlePreview">Golden Slapper</span>
            </div>
            <div className="lb-builder-lbl">SLAP HANDLE</div>
            <div className="ranks-select-row">
              <select id="lbAdjSelect" aria-label="Title adjective"></select>
              <select id="lbNounSelect" aria-label="Title noun"></select>
            </div>
            <div id="lbEmblemRow" className="ranks-emblem-row" style={{ display: 'none' }}></div>
            <div className="lb-builder" id="lbBuilder">
              <div className="lb-builder-lbl">TITLE ADJECTIVE</div>
              <div className="lb-chip-row" id="lbTitleAdjRow"></div>
              <div className="lb-builder-lbl">TITLE NOUN</div>
              <div className="lb-chip-row" id="lbTitleNounRow"></div>
              <div className="lb-builder-lbl">EMBLEM</div>
              <div className="lb-chip-row" id="lbTitleEmbRow"></div>
            </div>
            <div className="ranks-drawer-actions">
              <button type="button" className="ranks-act-btn secondary" id="lbRerollBtn">[[ico:dice]] REROLL</button>
              <button type="button" className="ranks-act-btn primary" id="lbSaveTitleBtn">SAVE TITLE</button>
            </div>
          </div>

          <div className="ranks-podium" id="lbPodium" style={{ display: 'none' }}></div>
          <div className="lb-rows" id="lbRows"></div>
          <div className="ranks-me-card" id="ranksMeCard">
            <div className="ranks-me-label">YOUR STANDING</div>
            <div className="ranks-me-top">
              <div className="ranks-me-ident">
                <span className="ranks-me-rank" id="ranksMeRank">#—</span>
                <span className="ranks-me-avatar" id="ranksMeAvatar" aria-hidden="true">[[ico:hand]]</span>
                <div className="ranks-me-text">
                  <div className="ranks-me-name" id="ranksMeName">Golden Slapper</div>
                  <div className="ranks-me-sub" id="ranksMeSub">No run posted this week</div>
                </div>
              </div>
              <div className="ranks-me-score" id="ranksMeScore">—</div>
            </div>
            <div className="ranks-qual-wrap">
              <div className="ranks-qual-head">
                <span className="ranks-qual-lbl" id="ranksQualLabel">WEEKLY QUALIFY · FLOOR 0 / 3</span>
                <span className="ranks-qual-reward" id="ranksQualReward">+10 [[ico:gem]] NEXT WEEK</span>
              </div>
              <div className="ranks-qual-bar" id="ranksQualBar"><i id="ranksQualFill" style={{ width: '0%' }}></i></div>
            </div>
            <div className="ranks-me-actions">
              <button type="button" className="ranks-act-btn secondary" id="ranksEditToggle" aria-expanded="false">[[ico:pencil]] TITLE</button>
              <button type="button" className="ranks-act-btn primary" id="ranksPlayBtn">[[ico:play]] PLAY PRIZE FIGHT</button>
            </div>
          </div>

          <div className="lb-meta" id="ranksFootNote">Flat weekly qualify reward (not rank-based): reach Prize Fight Floor 3 or Blitz Tier 3 to claim +10 [[ico:gem]] next week. Resets Monday 00:00 local.</div>
        </div>
      </section>
      </main>

      <div id="endOverlay" role="dialog" aria-label="Fight result">
        <div className="end-rays" aria-hidden="true"></div>
        <div className="end-card">
          <div className="end-scroll">
          <div className="end-hero">
            <div className="end-hero-art">
              <div id="endTrophy" style={{'display': 'none'}}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h12v3h4v2a5 5 0 0 1-5 5h-.42A6 6 0 0 1 13 15.92V18h4v3H7v-3h4v-2.08A6 6 0 0 1 7.42 12H7a5 5 0 0 1-5-5V5h4V2zm-2 5a3 3 0 0 0 3 3V7H4zm16 0h-3v3a3 3 0 0 0 3-3z" fill="currentColor"/></svg></div>
              <img id="endSprite" alt="" />
            </div>
            <div className="end-hero-txt">
              <div className="end-badge" id="endBadge" style={{'display': 'none'}}></div>
              <div className="end-head" id="endHead">KNOCKOUT!</div>
              <div className="end-sub" id="endSub"></div>
            </div>
          </div>
          <div id="endFinaleBanner" className="end-finale-banner" style={{'display': 'none'}}></div>
          <div id="endFinisher" className="end-finisher" style={{'display': 'none'}}></div>
          <div className="end-stars-box" id="endStars" style={{'display': 'none'}}></div>
          <div className="end-unlock" id="endUnlock"></div>
          <div className="end-stats" id="endStats"></div>
          <div className="end-tip" id="endTip"></div>
          <div id="endHardHint" className="end-hard-hint" style={{'display': 'none'}}></div>
          <div id="endFarmBar" className="end-farm-bar" style={{'display': 'none'}}>
            <button className="end-farm-btn end-farm-toggle" id="endAutoFarmToggle" type="button">[[ico:repeat]] AUTO-FARM: OFF</button>
            <button className="end-farm-btn end-farm-prev" id="endFarmPrevBtn" type="button" style={{'display': 'none'}}>[[ico:repeat]] FARM PREV</button>
            <button className="end-farm-btn end-farm-upg" id="endUpgradeBtn" type="button" style={{'display': 'none'}}>[[ico:up]] UPGRADE</button>
          </div>
          </div>
          <div className="end-foot">
          <div id="endAdDoubleWrap" className="end-ad-double-wrap">
            <button className="end-ad-double-btn" id="endAdDoubleBtn" type="button">
              <span className="ead-icon">[[ico:clapper]]</span>
              <span className="ead-text" id="endAdDoubleText">WATCH AD TO DOUBLE REWARDS</span>
              <span className="ead-bonus" id="endAdDoubleBonus">+0</span>
            </button>
          </div>
          <div id="endBossReviveWrap" className="end-boss-revive-wrap" style={{'display': 'none'}}>
            <button className="end-boss-revive-btn" id="endBossReviveBtn" type="button">[[ico:heart-green]] REVIVE · WATCH AD</button>
            <div className="end-boss-revive-sub" id="endBossReviveSub"></div>
          </div>
          <div className="end-ad-row">
            <div id="endBossDmgAdWrap" className="end-ad-cell" style={{'display': 'none'}}>
              <button className="end-boss-dmg-btn" id="endBossDmgAdBtn" type="button">[[ico:bolt]] 2X DAMAGE · AD</button>
            </div>
            <div id="endReviveWrap" className="end-ad-cell" style={{'display': 'none'}}>
              <button className="end-revive-btn" id="endReviveBtn" type="button">[[ico:clapper]] REVIVE · 50% HP</button>
              <div id="endReviveSub" className="end-revive-sub" style={{'display': 'none'}}>Once per run · Back at 50% HP · Max 5 ad revives/day</div>
            </div>
          </div>
          <div className="end-btns">
            <button className="ctl-btn end-next" id="nextBtn">NEXT VICTIM →</button>
            <button className="ctl-btn end-again" id="againBtn">FIGHT AGAIN</button>
            <button className="ctl-btn end-choose" id="chooseBtn">STAGES</button>
            <button className="ctl-btn end-home" id="endHomeBtn" style={{'display': 'none'}}>HOME</button>
          </div>
          </div>
        </div>
      </div>

      <div id="finaleVictoryOverlay" className="fv-overlay" role="dialog" aria-modal="true" aria-label="Victory milestone" style={{'display': 'none'}}>
        <div className="fv-card" id="fvCard">
          <div className="fv-rays" aria-hidden="true"></div>
          <div className="fv-inner">
            <div className="fv-crest" id="fvCrest">[[ico:trophy]]</div>
            <div className="fv-badge" id="fvBadge">CAMPAIGN COMPLETE</div>
            <h2 className="fv-title" id="fvTitle">CAMPAIGN CONQUERED!</h2>
            <p className="fv-sub" id="fvSub"></p>
            <div className="fv-next-box" id="fvNextBox">
              <div className="fv-next-kicker" id="fvNextKicker">WHAT&apos;S NEXT</div>
              <div className="fv-next-title" id="fvNextTitle"></div>
              <div className="fv-next-desc" id="fvNextDesc"></div>
            </div>
            <div className="fv-actions">
              <button type="button" className="ctl-btn primary fv-primary" id="fvPrimaryBtn">CONTINUE →</button>
              <button type="button" className="ctl-btn fv-secondary" id="fvRewardsBtn">[[ico:clipboard]] VIEW REWARDS</button>
            </div>
          </div>
        </div>
      </div>

      <div id="startMenu" className="open" role="dialog" aria-label="Start menu">
        <div className="menu-top-bar">
          <span className="menu-ver" id="menuVersion"></span>
          <button id="menuMusicBtn" aria-label="Toggle music" aria-pressed="true">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9v6h4l6 5V4L8 9H4z" fill="currentColor"/>
              <path className="mwave" d="M16.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <path className="mwave" d="M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
        <div className="menu-header">
          <div className="menu-logo-type"><span className="mlt-top">IDLE</span><span className="mlt-main">SLAPPER</span></div>
          <div className="menu-tagline">[[ico:star]] TAP · SLAP · WIN! [[ico:star]]</div>
        </div>
        <div className="menu-actions">
          <div className="menu-resume-pill" id="menuResumePill" style={{ display: 'none' }}></div>
          <div className="menu-feats" id="menuFeats">
            <span className="mf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" fill="currentColor"/></svg>60 FOES</span>
            <span className="mf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0l2.1 6.9L21 4l-2.9 6.9L24 12l-5.9 1.1L21 20l-6.9-2.9L12 24l-2.1-6.9L3 20l2.9-6.9L0 12l5.9-1.1L3 4l6.9 2.9z" fill="currentColor"/></svg>29 SKILLS</span>
            <span className="mf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h12v3h4v2a5 5 0 0 1-5 5h-.42A6 6 0 0 1 13 15.92V18h4v3H7v-3h4v-2.08A6 6 0 0 1 7.42 12H7a5 5 0 0 1-5-5V5h4V2z" fill="currentColor"/></svg>DAILY LOOT</span>
          </div>
          <button id="playBtn" className="play-btn-arcade">
            <span className="pb-text">PLAY</span>
          </button>
          <div className="menu-google-row" id="menuGoogleRow">
            <button id="menuGoogleBtn" type="button" className="menu-google-btn">
              <svg className="mgb-ico" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4.2 2.8c-.4.4-.7 1-.7 1.8v14.8c0 .8.3 1.4.7 1.8l.1.1 8.3-8.3v-.2L4.3 2.7l-.1.1z" fill="#32bbff"/>
                <path d="M15.4 15.8 12.6 13v-.2l2.8-2.8.1.1 3.3 1.9c.9.5.9 1.4 0 1.9l-3.4 1.9z" fill="#ffce00"/>
                <path d="M15.5 15.7 12.6 12.8 4.2 21.2c.3.3.9.4 1.5 0l9.8-5.5" fill="#f04338"/>
                <path d="M15.5 10.1 5.7 4.6c-.6-.4-1.2-.3-1.5 0l8.4 8.4 2.9-2.9z" fill="#00d863"/>
              </svg>
              <span className="mgb-label" id="menuGoogleLabel">SIGN IN WITH GOOGLE PLAY</span>
              <span className="mgb-badge" id="menuGoogleBadge" style={{ display: 'none' }}>SYNCED</span>
            </button>
            <div className="menu-account-status" id="menuAccountStatus">Cloud Save ready — sign in to back up progress</div>
          </div>
        </div>
      </div>

      <div id="googleWelcomeOverlay" className="sheet-overlay gw-overlay" role="dialog" aria-modal="true" aria-label="Google Play Cloud Save" style={{ display: 'none' }}>
        <div className="gw-card">
          <button type="button" className="gw-close" id="gwCloseBtn" aria-label="Close">[[ico:x]]</button>
          <div className="gw-emblem" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="34" height="34">
              <path d="M4.2 2.8c-.4.4-.7 1-.7 1.8v14.8c0 .8.3 1.4.7 1.8l.1.1 8.3-8.3v-.2L4.3 2.7l-.1.1z" fill="#32bbff"/>
              <path d="M15.4 15.8 12.6 13v-.2l2.8-2.8.1.1 3.3 1.9c.9.5.9 1.4 0 1.9l-3.4 1.9z" fill="#ffce00"/>
              <path d="M15.5 15.7 12.6 12.8 4.2 21.2c.3.3.9.4 1.5 0l9.8-5.5" fill="#f04338"/>
              <path d="M15.5 10.1 5.7 4.6c-.6-.4-1.2-.3-1.5 0l8.4 8.4 2.9-2.9z" fill="#00d863"/>
            </svg>
          </div>
          <div className="gw-kicker">CLOUD BACKUP</div>
          <h2 className="gw-title">GOOGLE PLAY CLOUD SAVE</h2>
          <p className="gw-sub">Keep your fighters, skins, and gems protected everywhere you play.</p>
          <ul className="gw-bullets">
            <li><span aria-hidden="true">[[ico:cloud]]</span> Back up progress automatically across devices</li>
            <li><span aria-hidden="true">[[ico:shield]]</span> Protect purchases, skins &amp; gems</li>
            <li><span aria-hidden="true">[[ico:bolt]]</span> Instant sync when switching phones</li>
          </ul>
          <div className="gw-actions">
            <button type="button" className="ctl-btn gw-signin-btn" id="gwSignInBtn">
              <svg className="gw-g-ico" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.2-1 2.3-2 3v2.5h3.3c1.9-1.8 3-4.4 3-7.3z" fill="#4285F4"/>
                <path d="M12 22c2.7 0 5-.9 6.7-2.5l-3.3-2.5c-.9.6-2.1 1-3.4 1-2.6 0-4.9-1.8-5.7-4.2H2.9v2.6C4.6 19.7 8 22 12 22z" fill="#34A853"/>
                <path d="M6.3 13.8c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8V7.6H2.9C2.3 8.9 2 10.4 2 12s.3 3.1.9 4.4l3.4-2.6z" fill="#FBBC05"/>
                <path d="M12 6c1.5 0 2.8.5 3.8 1.5l2.8-2.8C16.9 3.1 14.7 2 12 2 8 2 4.6 4.3 2.9 7.6l3.4 2.6C7.1 7.8 9.4 6 12 6z" fill="#EA4335"/>
              </svg>
              <span>CONTINUE WITH GOOGLE</span>
            </button>
            <button type="button" className="ctl-btn gw-guest-btn" id="gwGuestBtn">PLAY AS GUEST</button>
          </div>
        </div>
      </div>

      <div id="chestModalOverlay" className="sheet-overlay chest-overlay" style={{ display: 'none' }} role="dialog" aria-label="7-Day Daily Rewards">
        <div className="chest-modal-card" id="chestModalCard">
          <div className="chest-modal-head">
            <span className="cm-title">[[ico:gift]] 7-DAY REWARDS</span>
            <button type="button" className="cm-close" id="chestModalClose" aria-label="Close">[[ico:x]]</button>
          </div>
          <div id="chestModalBody"></div>
        </div>
      </div>

      <div id="awayCard" role="dialog" aria-label="Offline earnings">
        <div className="away-inner">
          <div className="away-ico" aria-hidden="true"><span>[[ico:coin]]</span><span>[[ico:coin]]</span><span>[[ico:coin]]</span></div>
          <div className="away-head">WELCOME BACK!</div>
          <div className="away-sub" id="awayText"></div>
          <div className="away-amt" id="awayAmt"></div>
          <div className="away-miner-info" id="awayMinerInfo" style={{ display: 'none' }}></div>
          <div className="away-btns">
            <button id="awayClaim">CLAIM</button>
            <button id="awayDoubleBtn" className="away-double-btn">[[ico:tv]] 2× AD</button>
            <button id="awayUnlockBtn" className="away-unlock-btn" style={{ display: 'none' }}>[[ico:unlock]] UNLOCK MINER · [[ico:gem]] 450</button>
          </div>
        </div>
      </div>

      <div id="playLoader" role="status" aria-label="Loading">
        <div className="pl-kicker">[[ico:star]] GET READY [[ico:star]]</div>
        <div className="pl-logo">IDLE<br /><span>SLAPPER</span></div>
      <img className="pl-hand" src={HAND_URI} alt="" />
        <div className="pl-bar-wrap">
          <div className="pl-bar"><i id="playFill"></i></div>
        </div>
        <div className="pl-pct" id="playPct">0%</div>
        <div className="pl-tip" id="playTip">Sharpening the slaps…</div>
      </div>

<div id="introOverlay" role="dialog" aria-label="Welcome to Idle Slapper">
        <div className="intro-card" id="introCard">
          <div className="intro-k" id="introK">1 / 3</div>
          <div className="intro-ico" id="introIco">[[ico:bolt]]</div>
          <div className="intro-h" id="introH"></div>
          <p className="intro-p" id="introP"></p>
          <div className="intro-dots" id="introDots"><i className="on"></i><i></i><i></i></div>
          <button className="ctl-btn intro-next" id="introNext">NEXT</button>
          <button className="intro-skip" id="introSkip">Skip intro</button>
        </div>
      </div>

      <div id="adModal" role="dialog" aria-label="Rewarded Advertisement" style={{'display': 'none'}}>
        <div className="ad-card">
          <div className="ad-header-row">
            <span className="ad-badge">[[ico:clapper]] SPONSORED AD</span>
            <span className="ad-countdown" id="adCountdown">Reward in 2s</span>
          </div>
          <div className="ad-media-box">
            <div className="ad-screen-icon" id="adScreenIcon">[[ico:tv]]</div>
            <div className="ad-sponsor-title" id="adSponsorTitle">Slap Master 3D</div>
            <div className="ad-tagline" id="adTagline">Maximum slaps. Zero cooldown. Play now!</div>
            <div className="ad-loading-dots"><span></span><span></span><span></span></div>
          </div>
          <div className="ad-progress-bar"><div className="ad-progress-fill" id="adProgressFill"></div></div>
          <button className="ctl-btn ad-claim-btn" id="adClaimBtn" style={{'display': 'none'}}>CLAIM REWARD [[ico:x]]</button>
        </div>
      </div>

      <div id="mockCheckout" role="dialog" aria-label="Store checkout">
        <div className="mock-card">
          <div className="mock-badge">[[ico:shield]] SECURE CHECKOUT</div>
          <div className="mock-head">CONFIRM ORDER</div>
          <div className="mock-note" id="mockNote">Official Google Play &amp; RevenueCat billing. Fast and secure 1-tap checkout.</div>
          <div className="mock-item" id="mockItemName"></div>
          <div className="mock-lines" id="mockLines"></div>
          <div className="mock-total" id="mockTotal"></div>
          <div className="mock-btns">
            <button className="ctl-btn" id="mockCancel">CANCEL</button>
            <button className="ctl-btn end-again" id="mockConfirm">COMPLETE PURCHASE</button>
          </div>
        </div>
      </div>

      <div id="bossIntro" role="dialog" aria-label="Boss fight intro">
        <div className="bi-warn">[[ico:alert]] BOSS FIGHT [[ico:alert]]</div>
        <img id="biSprite" alt="" />
        <div className="bi-name" id="biName"></div>
        <div className="bi-spec" id="biSpec"></div>
        <div className="bi-sub">TAP TO SKIP</div>
      </div>

      <div id="levelUpOverlay" role="dialog" aria-label="Level up">
        <div className="lu-card">
          <div className="lu-head" id="luHead">LEVEL 2!</div>
          <div className="lu-ability">
            <div className="lu-icon"><img id="luIcon" alt="" /></div>
            <div>
              <div className="lu-new" id="luNew">NEW ABILITY</div>
              <div className="lu-name" id="luName"></div>
              <div className="lu-fx" id="luFx"></div>
            </div>
          </div>
          <div className="lu-gains" id="luGains"></div>
          <div className="lu-hint">TAP TO KEEP SLAPPING</div>
        </div>
      </div>

      <div id="sigIntel" className="sig-intel" role="dialog" aria-label="Enemy intel">
        <div className="si-card">
          <img id="siSpr" alt="" />
          <div className="si-name" id="siName"></div>
          <div className="si-meta" id="siMeta"></div>
          <div className="si-stats" id="siStats"></div>
          <div className="si-stars" id="siStars" style={{'display': 'none'}}></div>
          <div className="si-spec">
            <div className="si-spec-name" id="siSpecName"></div>
            <div className="si-spec-full" id="siSpecFull"></div>
            <div className="si-spec-cad" id="siCad"></div>
            <div className="si-tip" id="siTip"></div>
          </div>
          <div className="si-heal" id="siHeal"></div>
          <div className="si-btns">
            <button id="siBack" className="ctl-btn">BACK</button>
            <button id="siFight" className="ctl-btn primary">FIGHT →</button>
          </div>
        </div>
      </div>

      <div id="modeLoadingOverlay" className="mode-loading" style={{ display: 'none' }} role="status" aria-label="Loading fight">
        <div className="mode-loading-card">
          <div className="mode-loading-spin" aria-hidden="true"></div>
          <div className="mode-loading-txt">LOADING FIGHT…</div>
        </div>
      </div>

      <div id="challengeOverlay" className="sig-intel" role="dialog" aria-label="Daily Challenge">
        <div className="si-card ch-card" id="chCard" data-game="whack">
          <div className="ch-scene">
            <img className="ch-float f1" src="/minigames/gem.webp" alt=""/>
            <img className="ch-float f2" src="/minigames/coin.webp" alt=""/>
            <img className="ch-side left" id="chArtL" src="/minigames/mole-gold.webp" alt=""/>
            <img className="ch-side right" id="chArtR" src="/minigames/mole-bomb.webp" alt=""/>
            <img id="chSpr" src="/minigames/mole.webp" alt=""/>
            <div className="ch-head-row">
              <span className="ch-tier-badge" id="chTierBadge">[[ico:gamepad]] DAILY</span>
              <span className="ch-reward-pill" id="chRewardVal">[[ico:gem]] up to +10</span>
            </div>
          </div>
          <div className="si-name" id="chEnemyName">WHACK-A-MOLE</div>
          <div className="si-meta" id="chEnemyStats">TODAY'S MINI-GAME · 30s</div>
          <div className="ch-how"><span id="chCondIcon">[[ico:hammer]]</span><span><b id="chCondName">HOW TO PLAY</b><span className="ch-cond-desc" id="chCondDesc"></span></span></div>
          <div className="ch-ladder-label">[[ico:trophy]] SCORE BIG · WIN GEMS</div>
          <div className="ch-ladder" id="chTierRow"></div>
          <div className="ch-strip">
            <div><span>[[ico:star]] YOUR BEST</span><b id="chBestVal">—</b><small id="chBestLine">Set one today!</small></div>
            <div><span>[[ico:flame]] STREAK</span><b id="chStreakVal">0d</b><small id="chStreakLine">Win daily!</small></div>
            <div><span>[[ico:ticket]] ATTEMPTS</span><b id="chAttemptsVal">1 FREE</b><small id="chAttemptsLine">Ad to retry</small></div>
            <div><span>[[ico:sunrise]] TOMORROW</span><b id="chTomorrowVal">—</b><small id="chTomorrowLine">Resets midnight</small></div>
          </div>
          <div className="ch-medals-row" id="chMedalsRow" aria-label="Mini-game personal bests"></div>
          <div className="ch-rules-note" id="chRulesNote">New mini-game daily · 1 free try · ad to retry</div>
          <div className="ch-status-note" id="chStatusNote" style={{ display: 'none' }}></div>
          <div className="si-btns">
            <button id="chBackBtn" className="ctl-btn" type="button">← BACK</button>
            <button id="chStartBtn" className="ctl-btn primary" type="button">[[ico:play]] PLAY</button>
          </div>
        </div>
      </div>

      <div id="prizeOverlay" className="sig-intel" role="dialog" aria-label="Prize Fight Ladder">
        <div className="si-card pz-card">
          <div className="pz-head-row">
            <div className="si-name" id="pzFloorTitle">[[ico:slot]] PRIZE FIGHT · FLOOR 1</div>
            <span className="pz-mult-badge" id="pzPotMult">×1.0</span>
          </div>
          <div className="mode-identity">No conditions — pure decisions: Safe heal 15% · 0.6× pot / Risky heal 8% · 1.2× + boon / Brutal no heal · 2.0× + boon</div>
          <div className="pz-goal-bar" id="pzGoalBar" style={{ display: 'none' }}>
            <div className="pz-goal-top"><span id="pzGoalLabel">[[ico:trophy]] WEEKLY QUALIFY</span><b id="pzGoalVal">0 / 3</b></div>
            <div className="pz-goal-track"><i id="pzGoalFill" style={{ width: '0%' }}></i></div>
          </div>
          <div className="pz-hp-wrap">
            <div className="pz-hp-lbl"><span>YOUR HP</span><b id="pzHpText">100 / 100</b></div>
            <div className="pz-hp-track"><i id="pzHpFill" style={{ width: '100%' }}></i></div>
          </div>
          <div className="pz-pot-bar">
            <div className="pz-pot-item"><span>PRIZE POT</span><b id="pzPotCoins">0 [[ico:coin]]</b></div>
            <div className="pz-pot-item"><span>GEMS</span><b id="pzPotGems">0 [[ico:gem]]</b></div>
          </div>
          <div className="pz-boons-row" id="pzBoonsRow" style={{ display: 'none' }}></div>
          <button id="pzCashOutBtn" className="ctl-btn pz-cashout-btn" type="button" style={{ display: 'none' }}>[[ico:bag]] CASH OUT NOW</button>
          <div className="pz-pick-label">CHOOSE YOUR NEXT CONTRACT</div>
          <div className="pz-contracts" id="pzContracts"></div>
          <button className="ctl-btn rt-back-btn" id="pzBackBtn" type="button">← BACK TO HUB</button>
        </div>
      </div>


      <div id="plinkoOverlay" className="sig-intel" role="dialog" aria-label="Vault Arcade">
        <div className="si-card pk-card" id="pkCard" data-vgame="plinko">
          <div className="pk-head">
            <button id="pkBackBtn" className="pk-exit" type="button" aria-label="Exit Vault Arcade">[[ico:x]]</button>
            <div className="pk-title-wrap">
              <div className="si-name" id="pkTitle">[[ico:slot]] VAULT ARCADE<span className="va-3games-pill">4 GAMES</span></div>
              <div className="pk-subtitle" id="pkSubtitle">Centre drop · tap PLAY</div>
            </div>
            <div className="pk-head-badges">
              <span className="va-plays-pill" id="vaPlaysPill">10/10 PLAYS</span>
              <span className="pz-mult-badge" id="pkBestBadge">BEST 0 [[ico:coin]]</span>
            </div>
          </div>


          <div className="va-tabs" id="vaGameTabs" role="tablist" aria-label="Vault Arcade Games — 4 games">
            <button type="button" className="active" data-vgame="plinko" role="tab" aria-selected="true"><span className="va-tab-ico">[[ico:coin]]</span><span className="va-tab-name">PLINKO</span><span className="va-tab-sub">DROP BALLS</span></button>
            <button type="button" data-vgame="mines" role="tab" aria-selected="false"><span className="va-tab-ico">[[ico:bomb]]</span><span className="va-tab-name">MINES</span><span className="va-tab-sub">SLAP TILES</span></button>
            <button type="button" data-vgame="crash" role="tab" aria-selected="false"><span className="va-tab-ico">[[ico:rocket]]</span><span className="va-tab-name">CRASH</span><span className="va-tab-sub">CASH OUT</span></button>
            <button type="button" data-vgame="dice" role="tab" aria-selected="false"><span className="va-tab-ico">[[ico:dice]]</span><span className="va-tab-name">DICE</span><span className="va-tab-sub">OVER / UNDER</span></button>
          </div>

          <div className="va-hint" id="vaHint" role="note" style={{ display: 'none' }}>
            <span className="va-hint-txt">[[ico:tap]] <b>4 games in here!</b> Tap a tab below to switch — [[ico:coin]] Plinko · [[ico:bomb]] Mines · [[ico:rocket]] Crash · [[ico:dice]] Dice</span>
            <span className="va-hint-ok">GOT IT [[ico:check]]</span>
          </div>
          <div className="va-coin-layer" id="vaCoinLayer" aria-hidden="true"></div>

          <div className="pk-hud">
            <div className="pk-stat"><span>BALANCE</span><b id="pkBalanceVal">0 [[ico:coin]]</b></div>
            <div className="pk-stat"><span>NET</span><b id="pkNetVal">0 [[ico:coin]]</b></div>
            <div className="pk-stat"><span id="pkThirdLbl">BALLS</span><b id="pkBallsVal">10</b></div>
          </div>
          <div className="va-caps-line" id="vaCapsLine" aria-label="Daily Vault caps"></div>

          <div className="va-pane active" id="vaPanePlinko">
            <div className="pk-history empty" id="pkHistory" aria-live="polite"></div>
            <div className="pk-board-wrap va-board-wrap">
              <canvas id="plinkoCanvas" width={460} height={440}></canvas>
            </div>
            <div className="pk-config" id="pkConfig">
              <div className="pk-cfg pk-cfg-wide">
                <label htmlFor="pkBetVal">BET / BALL · MIN 5K</label>
                <div className="pk-cfg-row">
                  <b id="pkBetVal">5K</b>
                  <button id="pkBetHalf" className="pk-mini" type="button">½</button>
                  <button id="pkBetDouble" className="pk-mini" type="button">2×</button>
                  <button id="pkBetMax" className="pk-mini max" type="button">MAX</button>
                </div>
              </div>
              <div className="pk-cfg pk-cfg-wide">
                <label htmlFor="pkBallsRange">BALLS · <b id="pkBallsCfgVal">10</b></label>
                <input id="pkBallsRange" type="range" min="1" max="100" step="1" defaultValue="10" />
              </div>
              <div className="pk-cfg">
                <label>RISK LEVEL</label>
                <div className="pk-seg" id="pkRiskSeg">
                  <button type="button" data-risk="low">LOW</button>
                  <button type="button" data-risk="medium">MED</button>
                  <button type="button" data-risk="high">HIGH</button>
                </div>
              </div>
              <div className="pk-cfg">
                <label>ROWS · 8–16</label>
                <div className="pk-cfg-row pk-rows-stepper">
                  <button id="pkRowsMinus" className="pk-mini" type="button" aria-label="Fewer rows">−</button>
                  <b id="pkRowsVal">12</b>
                  <button id="pkRowsPlus" className="pk-mini" type="button" aria-label="More rows">+</button>
                </div>
              </div>
            </div>
            <div className="pk-total-row">
              <div className="pk-total"><span>TOTAL BET</span><b id="pkTotalVal">50K [[ico:coin]]</b></div>
              <button id="pkDropBtn" className="ctl-btn primary pk-play" type="button">[[ico:play]] PLAY</button>
            </div>
          </div>

          <div className="va-pane" id="vaPaneMines">
            <div className="pk-status" id="mnStatusStrip">Pick traps &amp; slap vault tiles open</div>
            <div className="mn-ladder" id="mnLadder"></div>
            <div className="pk-board-wrap va-board-wrap">
              <canvas id="minesCanvas" width={460} height={440}></canvas>
            </div>
            <div className="pk-config" id="mnConfig">
              <div className="pk-cfg pk-cfg-wide">
                <label htmlFor="mnBetVal">BET · MIN 5K</label>
                <div className="pk-cfg-row">
                  <b id="mnBetVal">5K</b>
                  <button id="mnBetHalf" className="pk-mini" type="button">½</button>
                  <button id="mnBetDouble" className="pk-mini" type="button">2×</button>
                  <button id="mnBetMax" className="pk-mini max" type="button">MAX</button>
                </div>
              </div>
              <div className="pk-cfg pk-cfg-wide">
                <label>TRAPS (4×4)</label>
                <div className="pk-seg" id="mnBombsSeg">
                  <button type="button" data-bombs="3">3</button>
                  <button type="button" data-bombs="5">5</button>
                  <button type="button" data-bombs="7">7</button>
                  <button type="button" data-bombs="10">10</button>
                </div>
              </div>
            </div>
            <div className="pk-total-row">
              <div className="pk-total"><span id="mnPayoutLbl">TOTAL BET</span><b id="mnPayoutVal">5K [[ico:coin]]</b></div>
              <button id="mnPlayBtn" className="ctl-btn primary pk-play" type="button">[[ico:play]] PLAY</button>
              <button id="mnCashBtn" className="ctl-btn primary pk-play pk-cash" type="button" style={{ display: 'none' }}>[[ico:bag]] CASH OUT</button>
            </div>
          </div>

          <div className="va-pane" id="vaPaneCrash">
            <div className="pk-history empty" id="crHistory" aria-live="polite"></div>
            <div className="pk-board-wrap va-board-wrap">
              <canvas id="crashCanvas" width={460} height={440}></canvas>
            </div>
            <div className="pk-config" id="crConfig">
              <div className="pk-cfg pk-cfg-wide">
                <label htmlFor="crBetVal">BET · MIN 5K</label>
                <div className="pk-cfg-row">
                  <b id="crBetVal">5K</b>
                  <button id="crBetHalf" className="pk-mini" type="button">½</button>
                  <button id="crBetDouble" className="pk-mini" type="button">2×</button>
                  <button id="crBetMax" className="pk-mini max" type="button">MAX</button>
                </div>
              </div>
              <div className="pk-cfg pk-cfg-wide">
                <label>AUTO CASH OUT</label>
                <div className="pk-seg" id="crAutoSeg">
                  <button type="button" data-auto="0">OFF</button>
                  <button type="button" data-auto="1.5">1.5×</button>
                  <button type="button" data-auto="2">2×</button>
                  <button type="button" data-auto="3">3×</button>
                  <button type="button" data-auto="5">5×</button>
                </div>
              </div>
            </div>
            <div className="pk-total-row">
              <div className="pk-total"><span id="crPayoutLbl">TOTAL BET</span><b id="crTotalVal">5K [[ico:coin]]</b></div>
              <button id="crPlayBtn" className="ctl-btn primary pk-play" type="button">[[ico:rocket]] LAUNCH</button>
              <button id="crCashBtn" className="ctl-btn primary pk-play pk-cash" type="button" style={{ display: 'none' }}>[[ico:bag]] CASH OUT</button>
            </div>
          </div>

          <div className="va-pane" id="vaPaneDice">
            <div className="pk-history empty" id="dcHistory" aria-live="polite"></div>
            <div className="pk-board-wrap va-board-wrap">
              <canvas id="diceCanvas" width={460} height={440}></canvas>
            </div>
            <div className="pk-config" id="dcConfig">
              <div className="pk-cfg pk-cfg-wide">
                <label htmlFor="dcBetVal">BET · MIN 5K</label>
                <div className="pk-cfg-row">
                  <b id="dcBetVal">5K</b>
                  <button id="dcBetHalf" className="pk-mini" type="button">½</button>
                  <button id="dcBetDouble" className="pk-mini" type="button">2×</button>
                  <button id="dcBetMax" className="pk-mini max" type="button">MAX</button>
                </div>
              </div>
              <div className="pk-cfg pk-cfg-wide">
                <label>ROLL</label>
                <div className="pk-seg" id="dcDirSeg">
                  <button type="button" data-dir="under">UNDER</button>
                  <button type="button" data-dir="over">OVER</button>
                </div>
              </div>
              <div className="pk-cfg va-span2">
                <label htmlFor="dcChanceRange">WIN CHANCE · <b id="dcChanceVal">50%</b> · PAYS <b id="dcPayVal">1.84×</b></label>
                <input id="dcChanceRange" type="range" min="5" max="90" step="5" defaultValue="50" />
              </div>
            </div>
            <div className="pk-total-row">
              <div className="pk-total"><span>TOTAL BET</span><b id="dcTotalVal">5K [[ico:coin]]</b></div>
              <button id="dcRollBtn" className="ctl-btn primary pk-play" type="button">[[ico:dice]] ROLL</button>
            </div>
          </div>
        </div>
      </div>

      <div id="skillRewardOverlay" role="dialog" aria-label="Skill reward" style={{'display': 'none'}}>
        <div className="sr-card">
          <div className="sr-badge">[[ico:trophy]] SKILL REWARD!</div>
          <div className="sr-title">YOU GOT A SKILL!</div>
          <div className="sr-ability">
            <div className="sr-icon"><img id="srIcon" alt="" /></div>
            <div>
              <div className="sr-new" id="srSource">GRUMPY TEDDY DEFEATED</div>
              <div className="sr-name" id="srName">Second Hand</div>
              <div className="sr-fx" id="srFx"></div>
            </div>
          </div>
          <button className="ctl-btn sr-claim" id="srClaimBtn" type="button">[[ico:gift]] CLAIM IT</button>
          <div className="sr-hint">Your left hand joins the fight — slaps alternate L / R, doubling your cycle rate.</div>
        </div>
      </div>
      <div id="specialUnlockOverlay" role="dialog" aria-label="Special unlocked" style={{'display': 'none'}}>
        <div className="sr-card">
          <div className="sr-badge">[[ico:bolt]] NEW SPECIAL UNLOCKED!</div>
          <div className="sr-title">YOU GOT A SPECIAL!</div>
          <div className="sr-ability">
            <div className="sr-icon big"><img id="suIcon" alt="" /></div>
            <div>
              <div className="sr-new" id="suBoss">BOSS DEFEATED</div>
              <div className="sr-name" id="suName"></div>
              <div className="sr-fx" id="suFx"></div>
            </div>
          </div>
          <button className="ctl-btn sr-claim" id="suClaimBtn" type="button">[[ico:bolt]] CLAIM IT</button>
          <div className="sr-hint">Find it in the special rail during fights — cast it when its charge is full.</div>
        </div>
      </div>
      <div id="autoGuideOverlay" role="dialog" aria-label="Auto battler unlocked" style={{'display': 'none'}}>
        <div className="sr-card">
          <div className="sr-badge">[[ico:bolt]] AUTO BATTLER UNLOCKED!</div>
          <div className="sr-title">HANDS-FREE SLAPPING</div>
          <div className="sr-ability">
            <div className="sr-icon"><span className="mu-ico">[[ico:robot]]</span></div>
            <div>
              <div className="sr-new">MONKEY (#10) DEFEATED</div>
              <div className="sr-name">Auto Slap</div>
              <div className="sr-fx">Your hands slap on their own. Manual tapping still builds combo faster — auto combo cap is halved. Perfect slaps are manual-timing only — they don't happen in auto. Toggle anytime: pause button in a fight, then SLAP MODE.</div>
            </div>
          </div>
          <button className="ctl-btn sr-claim" id="autoGuideEnableBtn" type="button">[[ico:bolt]] ENABLE AUTO SLAP</button>
          <button className="ctl-btn" id="autoGuideManualBtn" type="button" style={{'width':'100%','marginTop':'8px','padding':'11px 10px'}}>[[ico:hand]] KEEP MANUAL</button>
          <div className="sr-hint">You can switch back and forth whenever you like.</div>
        </div>
      </div>
      <div id="modeUnlockOverlay" role="dialog" aria-label="Mode unlocked" style={{'display': 'none'}}>
        <div className="sr-card">
          <div className="sr-badge">[[ico:gamepad]] NEW MODE UNLOCKED!</div>
          <div className="sr-title">MODE UNLOCKED!</div>
          <div className="sr-ability">
            <div className="sr-icon big"><span id="muIcon" className="mu-ico"></span></div>
            <div>
              <div className="sr-new">FRESH WAY TO FIGHT</div>
              <div className="sr-name" id="muName"></div>
              <div className="sr-fx" id="muFx"></div>
            </div>
          </div>
          <button className="ctl-btn sr-claim" id="muPlayBtn" type="button">[[ico:play]] PLAY NOW</button>
          <button className="ctl-btn mu-later" id="muLaterBtn" type="button">LATER</button>
          <div className="sr-hint">Find it any time in the MODES tab — it wears a NEW badge until you play it.</div>
        </div>
      </div>
      <div id="draftOverlay" role="dialog" aria-label="Cornerman draft" style={{'display': 'none'}}>
        <div className="draft-card-wrap">
          <div className="draft-badge">[[ico:glove]] YOUR CORNERMAN SAYS…</div>
          <div className="draft-title" id="draftTitle">PICK A FIGHT BUFF</div>
          <div className="draft-sub" id="draftSub">It lasts for the rest of this run.</div>
          <div className="draft-cards" id="draftCards"></div>
        </div>
      </div>

      <div id="modeResultOverlay" role="dialog" aria-label="Mode result" style={{'display': 'none'}}>
        <div className="mr-card">
          <div className="mr-top-glow" aria-hidden="true"></div>
          <div className="mr-emblem-wrap" aria-hidden="true"><span id="mrEmblem">[[ico:trophy]]</span></div>
          <div className="mr-badge" id="mrBadge">MODE RESULT</div>
          <div className="mr-head" id="mrHead">RESULT</div>
          <div className="mr-sub" id="mrSub"></div>
          <div className="mr-hero" id="mrHero"></div>
          <div className="mr-stats" id="mrStats"></div>
          <div className="mr-actions">
            <button className="ctl-btn mr-primary" id="mrPrimaryBtn" type="button">CONTINUE</button>
            <button className="ctl-btn mr-ad" id="mrAdDoubleBtn" type="button" style={{'display': 'none'}}>[[ico:clapper]] Double coins (ad)</button>
            <button className="ctl-btn mr-ranks" id="mrRanksBtn" type="button" style={{'display': 'none'}}>[[ico:trophy]] Leaderboard</button>
            <button className="ctl-btn mr-home" id="mrHomeBtn" type="button">BACK TO HUB</button>
          </div>
        </div>
      </div>
      <div id="phase2OfferOverlay" className="sheet-overlay" role="dialog" aria-label="Special offer" style={{ display: 'none' }}>
        <div className="mr-card phase2-offer-card">
          <div className="mr-badge" id="p2oBadge">[[ico:gift]] BONUS OFFER</div>
          <div className="mr-head" id="p2oTitle">SPECIAL OFFER</div>
          <div className="mr-sub" id="p2oDesc"></div>
          <div className="p2o-meta" id="p2oMeta"></div>
          <button className="ctl-btn mr-ad" id="p2oPrimaryBtn" type="button">CONTINUE</button>
          <button className="ctl-btn mr-primary" id="p2oSecondaryBtn" type="button" style={{ display: 'none' }}>ALT OPTION</button>
          <button className="ctl-btn mr-home" id="p2oCloseBtn" type="button">NOT NOW</button>
        </div>
      </div>
      <div id="ascendOverlay" className="sheet-overlay" role="dialog" aria-label="Dragon Ascension" style={{ display: 'none' }}>
        <div className="mr-card p4-modal-card">
          <div id="ascStep1">
            <div className="mr-badge">[[ico:dragon]] PRESTIGE-LITE · ASCENSION</div>
            <div className="mr-head" id="ascHead">DRAGON ASCENSION</div>
            <div className="mr-sub" id="ascSub">Reset the 60-stage campaign at higher scaling for permanent cumulative power!</div>
            <div className="p4-asc-box" id="ascPreviewBox"></div>
            <button className="ctl-btn mr-ad" id="ascConfirmBtn" type="button">[[ico:dragon]] ASCEND NOW (+10 [[ico:gem]])</button>
            <button className="ctl-btn mr-home" id="ascCloseBtn" type="button">NOT YET</button>
          </div>
          <div id="ascStep2" style={{ display: 'none' }}>
            <div className="mr-badge asc-warn-badge">[[ico:alert]] FINAL CONFIRMATION</div>
            <div className="mr-head">RESET CAMPAIGN?</div>
            <div className="mr-sub">This cannot be undone. Double-check what will be wiped before ascending:</div>
            <div className="p4-asc-box" id="ascWarnBox"></div>
            <label className="asc-ack-row" htmlFor="ascAckChk">
              <input type="checkbox" id="ascAckChk" />
              <span>I understand my campaign progress will reset to Stage #1</span>
            </label>
            <button className="ctl-btn asc-danger-btn" id="ascFinalBtn" type="button" disabled>[[ico:repeat]] YES, ASCEND &amp; RESET</button>
            <button className="ctl-btn mr-home" id="ascBackBtn" type="button">← GO BACK</button>
          </div>
        </div>
      </div>
      <div id="eventOverlay" className="sheet-overlay" role="dialog" aria-label="Special Event" style={{ display: 'none' }}>
        <div className="mr-card p4-modal-card">
          <div className="chest-modal-head">
            <span className="cm-title" id="evHeadTitle">[[ico:party]] SPECIAL EVENT</span>
            <button type="button" className="cm-close" id="evCloseBtn" aria-label="Close">[[ico:x]]</button>
          </div>
          <div className="ev-banner-box">
            <div className="ev-badge" id="evBadge">LIMITED EVENT</div>
            <div className="ev-tagline" id="evTagline"></div>
            <div className="ev-wallet" id="evTokensVal">[[ico:ticket]] 0 EVENT TOKENS</div>
          </div>
          <div className="ev-earn-box" id="evEarnBox"></div>
          <div className="ev-stages-box" id="evStagesBox"></div>
          <div className="ev-missions-list" id="evMissionsList"></div>
          <div className="ev-emblems" id="evEmblemsRow"></div>
          <div className="ev-shop-list" id="evShopList"></div>
        </div>
      </div>
      <div id="achToast" role="status"></div>
      {/* Root-level: inside a .page it was display:none with the page, so
          purchase feedback fired from the hub (Remove Ads pill) was invisible. */}
      <div id="shopToast" role="status"></div>
      <div id="globalToast" role="status"></div>
      <div id="hangToast" role="alert">
        <span id="hangMsg"></span>
        <button id="hangRetry" type="button">RETRY</button>
        <button id="hangDismiss" type="button" aria-label="Dismiss">[[ico:x]]</button>
      </div>

      <div id="adBanner" className="ad-banner" style={{display: 'none'}} aria-hidden="true">
        <span className="ad-pill">AD</span>
        <span className="ad-text">SPONSORED ARCADE PARTNER</span>
      </div>

      <nav id="bottomNav" aria-label="Main Navigation">
        <button className="bnav-btn active" data-tab="home" data-goto="home" aria-label="Home">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 11h2.7v9h5.3v-6h3v6h5.3v-9h2.7L12 3z" fill="currentColor"/></svg>
          <span>HOME</span>
        </button>
        <button className="bnav-btn" data-tab="attrs" data-goto="attrs" aria-label="Grow stats and skills">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 7h-4v11h-6V10H5l7-7z" fill="currentColor"/></svg>
          <span>GROW</span><span className="bnav-badge" id="bnavGrowBadge" style={{ display: 'none' }}>0</span>
        </button>
        <button className="bnav-btn" data-tab="modes" data-goto="modes" aria-label="Special modes">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 6h9A5.5 5.5 0 0 1 22 11.5c0 2.9-2.1 5.5-4.7 5.5-1.5 0-2.6-.8-3.5-2H10.2c-.9 1.2-2 2-3.5 2C4.1 17 2 14.4 2 11.5A5.5 5.5 0 0 1 7.5 6zm-.3 3.2v2H5.2v1.6h2v2h1.6v-2h2v-1.6h-2v-2H7.2zm9.6-.7a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3zm2.5 2.6a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3z" fill="currentColor"/></svg>
          <span>MODES</span><span className="bnav-badge" id="bnavModesBadge" style={{ display: 'none' }}>1</span>
        </button>
        <button className="bnav-btn" data-tab="levels" data-goto="levels" aria-label="Stages">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="13" y="4" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="4" y="13" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="13" y="13" width="7" height="7" rx="1.5" fill="currentColor"/></svg>
          <span>STAGES</span>
        </button>
        <button className="bnav-btn" data-tab="shop" data-goto="shop" aria-label="Shop">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7 5.6 3h12.8L20 7H4zm0 2v10a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19V9h-5.5a2.75 2.75 0 0 1-5 0H4zm5.5 2.2a.8.8 0 0 1 1.5 0V13H9.5v-1.8z" fill="currentColor"/></svg>
          <span>SHOP</span>
        </button>
        <button className="bnav-btn" data-tab="more" id="bnavMoreBtn" aria-label="More sections">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2.2" fill="currentColor"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><circle cx="19" cy="12" r="2.2" fill="currentColor"/></svg>
          <span>MORE</span><span className="bnav-badge" id="bnavMoreBadge" style={{ display: 'none' }}>0</span>
        </button>
      </nav>

      <div id="moreSheetOverlay" className="sheet-overlay" style={{'display': 'none'}}>
        <div id="moreSheet" className="more-sheet" role="dialog" aria-label="More options">
          <div className="sheet-handle"></div>
          <div className="more-sheet-head">MORE &amp; ARCHIVES</div>
          <div className="more-list">
            <button className="more-row" data-goto="quests">
              <span className="mr-ico orange"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14a1 1 0 0 1 1 1v13.2a2 2 0 0 1-3.2 1.6L12 15.6l-4.8 3.2A2 2 0 0 1 4 17.2V4a1 1 0 0 1 1-1zm3 4v2h8V7H8zm0 4v2h5v-2H8z" fill="currentColor"/></svg></span>
              <span className="mr-main">
                <span className="mr-title">DAILY QUESTS</span>
                <span className="mr-sub" id="moreQuestsSub">[[ico:lock]] DEFEAT THE MONKEY (#10)</span>
              </span>
              <span className="mr-badge" id="moreQuestsBadge" style={{ display: 'none' }}>0</span>
              <span className="mr-arrow">›</span>
            </button>
            <button className="more-row" data-goto="awards">
              <span className="mr-ico gold"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h12v3h4v2a5 5 0 0 1-5 5h-.42A6 6 0 0 1 13 15.92V18h4v3H7v-3h4v-2.08A6 6 0 0 1 7.42 12H7a5 5 0 0 1-5-5V5h4V2zm-2 5a3 3 0 0 0 3 3V7H4zm16 0h-3v3a3 3 0 0 0 3-3z" fill="currentColor"/></svg></span>
              <span className="mr-main">
                <span className="mr-title">AWARDS &amp; STATS</span>
                <span className="mr-sub" id="moreAwardsSub">0 / 131 DONE</span>
              </span>
              <span className="mr-badge" id="moreAwardsBadge" style={{ display: 'none' }}>0</span>
              <span className="mr-arrow">›</span>
            </button>
            <button className="more-row" data-goto="help">
              <span className="mr-ico gold"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm.2 15.6a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4zM12 5.5c1.9 0 3.3 1.2 3.3 2.9 0 1.4-.9 2.1-1.8 2.7-.6.4-.8.6-.9 1.3h-1.7c.1-1.6.7-2.2 1.5-2.8.4-.3.7-.5.7-1 0-.6-.5-1-1.1-1-.7 0-1.2.4-1.3 1.3H8.9C9 6.6 10.2 5.5 12 5.5z" fill="currentColor"/></svg></span>
              <span className="mr-main">
                <span className="mr-title">HOW TO PLAY</span>
                <span className="mr-sub">THE RULES OF SLAPPING</span>
              </span>
              <span className="mr-arrow">›</span>
            </button>
            <button className="more-row" data-goto="settings">
              <span className="mr-ico orange"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.4 13a7.6 7.6 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7.7 7.7 0 0 0-1.7-1L14.8 3H9.2L8.7 5.6a7.7 7.7 0 0 0-1.7 1l-2.4-1-2 3.4L4.6 11a7.6 7.6 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7.7 7.7 0 0 0 1.7 1l.5 2.6h5.6l.5-2.6a7.7 7.7 0 0 0 1.7-1l2.4 1 2-3.4-2-1.6zM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" fill="currentColor"/></svg></span>
              <span className="mr-main">
                <span className="mr-title">SETTINGS</span>
                <span className="mr-sub" id="moreSettingsSub">MUSIC ON · SFX ON</span>
              </span>
              <span className="mr-arrow">›</span>
            </button>
          </div>
        </div>
      </div>
      <button id="debugFab" className="dbg-fab" type="button" aria-label="Open Debug Console" style={{ display: 'none' }}>[[ico:bug]]</button>

      <div id="debugOverlay" className="sheet-overlay dbg-overlay" role="dialog" aria-label="Debug Console" style={{ display: 'none' }}>
        <div className="dbg-modal">
          <div className="dbg-head">
            <div className="dbg-head-left">
              <div className="dbg-title">[[ico:bug]] DEBUG CONSOLE</div>
              <div className="dbg-live-bar" id="dbgLiveBar">LV 1 · 0 [[ico:coin]] · 0 [[ico:gem]]</div>
            </div>
            <button className="dbg-close" id="dbgCloseBtn" type="button" aria-label="Close Debug Console">[[ico:x]]</button>
          </div>
          <div className="dbg-tabs" id="dbgTabBar" role="tablist">
            <button type="button" className="dbg-tab active" data-dbgtab="profile">[[ico:bag]] PROFILE</button>
            <button type="button" className="dbg-tab" data-dbgtab="build">[[ico:chart]] BUILD</button>
            <button type="button" className="dbg-tab" data-dbgtab="stages">[[ico:map]] STAGES</button>
            <button type="button" className="dbg-tab" data-dbgtab="modes">[[ico:gamepad]] MODES</button>
            <button type="button" className="dbg-tab" data-dbgtab="combat">[[ico:swords]] COMBAT</button>
          </div>
          <div className="dbg-body" id="dbgTabBody"></div>
          <div className="dbg-note" id="dbgNote">Changes apply live and persist to save.</div>
        </div>
      </div>
    </div>
    </>
  );
}
