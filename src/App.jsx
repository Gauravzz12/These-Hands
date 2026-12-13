import React, { useEffect } from 'react';
import { initGameEngine } from './game/gameEngine.js';

export default function App() {
  useEffect(() => {
    initGameEngine();
  }, []);

  return (
    <>
<div id="bootShell" role="status" aria-label="Loading Idle Slapper">
      <div className="bs-kicker">★ ARCADE IDLE FIGHTER ★</div>
      <div className="bs-logo">IDLE<br /><span>SLAPPER</span></div>
      <img className="bs-hand" src="data:image/webp;base64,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" alt="" />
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
          <span id="coinCount">0</span>
        </div>
        <div className="pill gem" id="gemPill" aria-label="Gems">
          <svg className="gem-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10l4 6-9 12L3 9l4-6z" fill="#29b7d8"/><path d="M7 3h10l-1.6 2.4H8.6z" fill="#8fe9fb"/><path d="M7 3l1.6 2.4L5.8 9H3z" fill="#5fd7f2"/><path d="M17 3l4 6h-2.8L15.4 5.4z" fill="#1aa8cc"/><path d="M8.6 5.4h6.8L18.2 9H5.8z" fill="#cdf6ff"/><path d="M5.8 9h3.8L12 21z" fill="#17a2c6"/><path d="M9.6 9h4.8L12 21z" fill="#79e2f7"/><path d="M14.4 9h3.8L12 21z" fill="#0d84a8"/><path d="M3 9h18M9.6 9l2.4 12M14.4 9L12 21M5.8 9L7 3M18.2 9L17 3" fill="none" stroke="#0b4f63" strokeWidth="0.7" opacity="0.5"/><path d="M9.6 6.1h2.3l-.8 2H9z" fill="#ffffff" opacity="0.85"/><path d="M7 3h10l4 6-9 12L3 9l4-6z" fill="none" stroke="#0b4f63" strokeWidth="1.6" strokeLinejoin="round"/><path d="M20.7 1.3l.55 1.45L22.7 3.3l-1.45.55L20.7 5.3l-.55-1.45L18.7 3.3l1.45-.55z" fill="#ffffff" stroke="#0e7ea3" strokeWidth="0.5" strokeLinejoin="round"/></svg>
          <span id="gemCount">0</span>
        </div>
        <div className="pill embers" id="hudEmbersPill" aria-label="Soul Embers" style={{'display': 'none'}}>
          <span className="ember-ico" aria-hidden="true">🔥</span>
          <span id="hudEmbersCount">0</span>
        </div>
        <div className="pill level" id="levelPill" aria-label="Player level">LV <span id="levelVal">1</span></div>
        <button className="icon-btn" id="soundBtn" aria-label="Toggle sound">
          <svg viewBox="0 0 24 24" id="soundIco" aria-hidden="true"><path d="M4 9v6h4l6 5V4L8 9H4z" fill="currentColor"/><path className="wave" d="M16.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path className="wave" d="M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
        </button>
      </header>

      <main id="pages">
      <section id="pageHome" className="page active" aria-label="Home">
        <div id="saveNotice" style={{'display': 'none'}} role="status" title="Tap to dismiss">Save data was corrupted — started fresh. Backup kept.<span className="sn-x" aria-hidden="true">✕</span></div>
        <div id="skinNotice" style={{'display': 'none'}} role="status" title="Tap to dismiss"><span className="sn-ico" aria-hidden="true">🎉</span><div className="sn-msg"></div><span className="sn-x" aria-hidden="true">✕</span></div>
        <div id="storageNotice" style={{'display': 'none'}} role="status" title="Tap to dismiss">Saving unavailable in this browser context — progress won't persist here.<span className="sn-x" aria-hidden="true">✕</span></div>
        
        <div className="hub-stage" id="hubStage">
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
                <span className="b-ico">🎁</span>
                <span className="b-mult" id="hubChestDay">7-DAY</span>
                <span className="b-ad-badge ready" id="hubChestBadge" style={{ display: 'none' }}>!</span>
              </button>
              <div className="b-name">REWARDS</div>
              <div className="b-timer" id="hubChestTimer">DAILY</div>
            </div>

            <div className="booster-slot">
              <button className="booster-circle-btn quests" id="hubQuestsBtn" data-goto="quests" type="button" aria-label="Open Daily Quests">
                <span className="b-ico">📜</span>
                <span className="b-mult">DAILY</span>
                <span className="b-ad-badge ready" id="hubQuestBadge" style={{ display: 'none' }}>0</span>
              </button>
              <div className="b-name">QUESTS</div>
              <div className="b-timer" id="hubQuestsSub">LOCKED</div>
            </div>

            <button className="hub-remove-ads-pill" id="hubRemoveAdsBtn" type="button" aria-label="Remove Ads">
              <span className="hra-ico">🚫</span>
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
                <span className="b-ico">💰</span>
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
                <span className="b-ico">💥</span>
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
              <span className="hgb-kicker" id="hubGoalKicker">🎯 NEXT GOAL</span>
              <span className="hgb-text" id="hubGoalText">Keep fighting to upgrade!</span>
            </div>
            <span className="hgb-pip" id="hubGoalPip">🟢 READY</span>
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

          <div id="chestCard" className="chest-card-wrap chest-banner" style={{'display': 'none'}} role="region" aria-label="Daily rewards banner"></div>

          <div className="hub-p4-strip" id="hubEventsRow">
            <button type="button" className="hub-p4-btn event" id="hubEventBtn">
              <span className="hp4-ico" id="hubEventIco">🎉</span>
              <span className="hp4-txt">
                <span className="hp4-title" id="hubEventTitle">SEASONAL EVENT</span>
                <span className="hp4-sub" id="hubEventSub">🎟️ 0 TOKENS</span>
              </span>
            </button>
            <button type="button" className="hub-p4-btn ranks" id="hubLeaderboardBtn">
              <span className="hp4-ico">🏅</span>
              <span className="hp4-txt">
                <span className="hp4-title">WEEKLY RANKS</span>
                <span className="hp4-sub" id="hubLbSub">ENDLESS &amp; BLITZ</span>
              </span>
            </button>
          </div>

          <button type="button" className="hub-card ascend-card" id="hubAscendCard" style={{ display: 'none' }}>
            <span className="hc-ico gold">🐉</span>
            <span className="hc-main">
              <span className="hc-tag">PRESTIGE</span><span className="hc-title" id="hubAscendTitle">DRAGON ASCENSION</span>
              <span className="hc-sub" id="hubAscendSub">ASCEND FOR +35% DMG, +25% COINS &amp; +10 💎</span>
            </span>
          </button>

          <div className="hub-sec-label">SPECIAL MODES</div>
          <div className="hub-grid hub-modes-grid">
            <button className="hub-card" id="hubRushCard" type="button">
              <span className="hc-ico gold"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M1.6 9.2h3M1.6 13.4h3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none"/><path fillRule="evenodd" d="M5.2 7.6 8.6 11 13 4.8l4.4 6.2 3.4-3.4-1.5 8.6a2 2 0 0 1-2 1.8H8.7a2 2 0 0 1-2-1.8L5.2 7.6zm8.3 2.4-2.4 4h2.1l-1.6 4 3.6-5h-2.2l1.8-2.9h-1.3z" fill="currentColor"/><path d="M8.2 20.6h9.6v1.6H8.2z" fill="currentColor"/></svg></span>
              <span className="hc-main">
                <span className="hub-mode-badge mode-new-badge" id="hubRushBadge" style={{'display': 'none'}}>NEW</span>
                <span className="hc-title">BOSS RUSH</span>
                <span className="hc-sub" id="hubRushSub">BEAT THE DARK KNIGHT (#20) TO UNLOCK</span>
                <span className="hc-status" id="hubRushStatus" style={{ display: 'none' }}></span>
                <span role="button" tabIndex={0} className="hc-refill-btn" id="hubRushRefill" style={{ display: 'none' }}>🎬 REFILL · AD</span>
              </span>
              <span className="hc-banner" id="hubRushBanner" style={{ display: 'none' }}><span className="hc-banner-play">▶</span> ACTIVE</span>
            </button>

            <button className="hub-card feature gold" id="hubBlitzCard" type="button">
              <img className="hc-img" src="/fx/mode-blitz.webp" alt=""/>
              <span className="hc-main">
                <span className="hub-mode-badge" id="hubBlitzBadge">NEW</span>
                <span className="hc-title">GOLDEN BLITZ</span>
                <span className="hc-sub" id="hubBlitzSub">DEFEAT THE MONKEY (#10) TO UNLOCK</span>
                <span className="hc-status" id="hubBlitzStatus" style={{ display: 'none' }}></span>
                <span role="button" tabIndex={0} className="hc-refill-btn" id="hubBlitzRefill" style={{ display: 'none' }}>🎬 REFILL · AD</span>
              </span>
              <span className="hc-banner" id="hubBlitzBanner" style={{ display: 'none' }}><span className="hc-banner-play">▶</span> ACTIVE</span>
            </button>

            <button className="hub-card" id="hubEndlessCard" type="button">
              <span className="hc-ico blue"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M2.5 9.2c2.4 0 2.4 1.9 4.8 1.9s2.4-1.9 4.8-1.9 2.4 1.9 4.8 1.9 2.4-1.9 4.6-1.9M2.5 14.8c2.4 0 2.4 1.9 4.8 1.9s2.4-1.9 4.8-1.9 2.4 1.9 4.8 1.9 2.4-1.9 4.6-1.9" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round"/></svg></span>
              <span className="hc-main">
                <span className="hub-mode-badge mode-new-badge" id="hubEndlessBadge" style={{'display': 'none'}}>NEW</span>
                <span className="hc-title">ENDLESS</span>
                <span className="hc-sub" id="hubEndlessSub">DEFEAT THE MIME (#7) TO UNLOCK</span>
                <span className="hc-status" id="hubEndlessStatus" style={{ display: 'none' }}></span>
                <span role="button" tabIndex={0} className="hc-refill-btn" id="hubEndlessRefill" style={{ display: 'none' }}>🎬 REFILL · AD</span>
              </span>
              <span className="hc-banner" id="hubEndlessBanner" style={{ display: 'none' }}><span className="hc-banner-play">▶</span> ACTIVE</span>
            </button>

            <button className="hub-card worlds-card" id="hubWorldsCard" type="button">
              <span className="hc-ico purple"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.9 4.1a8 8 0 0 1 1 3.4h-3.1a13.6 13.6 0 0 0-1.3-3.9c.5-.3 1.1-.5 1.7-.7.6.3 1.2.7 1.7 1.2zM12 4.1c.7 1 1.3 2.4 1.6 4h-3.2c.3-1.6.9-3 1.6-4zM7.1 6.1c.5-.5 1.1-.9 1.7-1.2.6.2 1.2.4 1.7.7A13.6 13.6 0 0 0 9.2 9.5H6.1a8 8 0 0 1 1-3.4zM4.3 11.5h4.5c0 1.7.2 3.3.7 4.7a8.1 8.1 0 0 1-5.2-4.7zm0 2h5.2a8.1 8.1 0 0 1-2.4 3.4 10.6 10.6 0 0 1-.8-3.4H4.3zm7.7 6.4c-.7-1-1.3-2.4-1.6-4h3.2c-.3 1.6-.9 3-1.6 4zm-1.9-6.4h3.8c-.1 1.4-.3 2.6-.6 3.6h-2.6c-.3-1-.5-2.2-.6-3.6zm1.9-1.9h-3.8c.1-1.4.3-2.6.6-3.6h2.6c.3 1 .5 2.2.6 3.6zm4.9 5.3a8.1 8.1 0 0 1-2.4-3.4h5.2a8.1 8.1 0 0 1-2.8 3.4zm.9-3.4a10.6 10.6 0 0 1-.8 3.4h-2c.5-1.4.7-3 .7-4.7h4.5a8 8 0 0 1-2.4 2.1z" fill="currentColor" transform="scale(0.92) translate(1,1)"/></svg></span>
              <span className="hc-main">
                <span className="hc-tag">✦ REALMS</span><span className="hc-title">WORLDS</span>
                <span className="hc-sub" id="hubWorldsSub">DEFEAT THE DRAGON LORD TO OPEN</span>
                <span className="hc-status" id="hubWorldsStatus" style={{ display: 'none' }}></span>
              </span>
              <span className="hc-banner" id="hubWorldsBanner" style={{ display: 'none' }}><span className="hc-banner-play">▶</span> ACTIVE</span>
            </button>
          </div>

          <button className="hub-card feature" id="hubFinishersCard" type="button" data-goto="finishers">
            <img className="hc-img" src="/fx/finisher-icon.webp" alt=""/>
            <span className="hc-main">
              <span className="hub-mode-badge mode-new-badge" id="hubFinishersBadge" style={{'display': 'none'}}>NEW</span>
              <span className="hc-title">FINISHERS</span>
              <span className="hc-sub" id="hubFinishersSub">BOSS KOs PAY +20% · FIRST 💎 300 · OTHERS 💎 900</span>
            </span>
          </button>


          <div className="hub-stats-card" id="hubStatsCard" data-goto="awards" style={{ cursor: 'pointer' }}>
            <div className="hsc-head">
              <span className="hsc-title">
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style={{ verticalAlign: 'middle', marginRight: '6px' }}>
                  <path d="M12 2l2.4 7.2L22 9.3l-5.8 4.9 1.8 7.8L12 17.5 5.9 22l1.8-7.8L2 9.3l7.6-.1L12 2z" fill="#f59e0b"/>
                </svg>
                HERO RECORD
                <span className="hsc-claim-pill" id="hscClaimPill" style={{ display: 'none' }}>🎁 CLAIM</span>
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

      <section id="pageBattle" className="page" aria-label="Battle">
      <div id="enemyBar">
        <div id="enemyName">Training Dummy</div>
        <div id="enemyMeta"></div>
        <div id="hpTrack"><div id="hpFill"></div><span id="hpText"></span><span id="bossMark"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M3 18h18l-1.5-9L14 13l-2-6-2 6-5.5-4L3 18zm0 2.2h18V22H3v-1.8z" fill="currentColor"/></svg></span></div>
        <div id="atkRow" style={{'display': 'none'}} aria-hidden="true">
          <span className="atk-lbl">⚔ SWING</span>
          <div id="atkTrack"><div id="atkFill"></div></div>
          <span id="atkTime">4.2s</span>
        </div>
        <div id="starLiveHud" aria-live="polite" style={{'display': 'none'}}></div>
      </div>


      <div id="stageWrap">
        <canvas id="game"></canvas>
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
              </div>
              <div id="modeHud" style={{'display': 'none'}}></div>
              <div className="stage-top-right">
                <div id="fightTimer" style={{'display': 'none'}} aria-label="Fight time remaining"></div>
                <button id="blitzTiersBtn" type="button" style={{'display': 'none'}}>🏆 TIERS ▾</button>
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
            <div className="po-badge">⏸ PAUSED</div>
            <div className="po-sub">Slaps &amp; enemy attacks are on hold.</div>
            <div className="po-fx">
              <div className="po-fx-title">✦ ACTIVE EFFECTS</div>
              <div id="pauseFxList" className="po-fx-list"></div>
            </div>
            <div className="po-fx" id="pauseLogBlock">
              <div className="po-fx-title">📜 COMBAT LOG</div>
              <div id="pauseCombatLog" className="po-log-list"><div className="po-fx-none">No combat events yet</div></div>
            </div>
            <div className="po-fin" id="pauseFinBlock">
              <div className="po-fin-title">💥 FINISHER MOVE</div>
              <div className="po-fin-chips">
                <button className="fin-chip active" id="finChipSky" type="button">💨 FLY-OFF SLAP</button>
                <button className="fin-chip" id="finChipPancake" type="button">✋ GROUND SLAM</button>
                <button className="fin-chip" id="finChipPinball" type="button">🎱 PINBALL</button>
                <button className="fin-chip" id="finChipClap" type="button">👏 THE CLAP</button>
              </div>
            </div>
            <button className="ctl-btn po-row" id="pauseAutoBtn" type="button" aria-pressed="false">⚡ AUTO BATTLE · <span id="pauseAutoState">OFF</span></button>
            <button className="ctl-btn po-row" id="pauseStagesBtn" type="button">📋 STAGE SELECT</button>
            <button className="ctl-btn po-resume" id="pauseResumeBtn" type="button">▶ RESUME</button>
          </div>
        </div>
        <div id="finPrompt" style={{'display': 'none'}} role="dialog" aria-label="Finisher prompt">
          <button id="finSkip" type="button" aria-label="Skip finisher">✕</button>
          <button id="finBtn" type="button">💥 FINISH!</button>
          <div id="finBonusTag">🪙 +20% COINS</div>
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
            <span className="pause-ico" id="pauseIco">⏸</span>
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
          <button type="button" className="subtab-btn active" data-growtab="power">⚡ POWER<span className="gtab-badge" data-gtab-badge style={{ display: 'none' }}>0</span></button>
          <button type="button" className="subtab-btn" data-growtab="build">🛠️ BUILD<span className="gtab-badge" data-gtab-badge style={{ display: 'none' }}>0</span></button>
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
          <button type="button" className="subtab-btn active" data-goto="levels">⚔ CAMPAIGN (60)</button>
          <button type="button" className="subtab-btn" data-goto="worlds" id="levelsWorldsTab">🌀 WORLDS (12)</button>
        </div>
        <div className="chap-bar" id="levelsChapterBar" aria-label="Jump to chapter"></div>
        <div id="selList"></div>
      </section>

      <section id="pageWorlds" className="page" aria-label="Worlds">
        <div className="sel-head">
          <button className="home-btn" data-goto="home" aria-label="Back to home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 11h2.7v9h5.3v-6h3v6h5.3v-9h2.7L12 3z" fill="currentColor"/></svg></button>
          <div>
            <div className="sel-title">WORLDS</div>
            <div className="sel-sub" id="worldsSub">BEYOND THE DRAGON LORD</div>
          </div>
        </div>
        <div className="subtab-bar" role="tablist" aria-label="Stage mode">
          <button type="button" className="subtab-btn" data-goto="levels">⚔ CAMPAIGN (60)</button>
          <button type="button" className="subtab-btn active" data-goto="worlds">🌀 WORLDS (12)</button>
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
          <button type="button" className="subtab-btn" data-goto="shop">🏪 BAZAAR</button>
          <button type="button" className="subtab-btn active" data-goto="sanctuary">🔥 EMBER SHOP</button>
        </div>
        <div className="sanc-tabs" id="sancTabs" role="tablist" aria-label="Sanctuary sections">
          <button type="button" className="sanc-tab active" data-sanctab="arts" id="sancTabArts">🔥 WORLD ARTS (0/8)</button>
          <button type="button" className="sanc-tab" data-sanctab="relics" id="sancTabRelics">🌀 RELIC VAULT (0/12)</button>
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
          <button type="button" className="subtab-btn" data-growtab="power">⚡ POWER<span className="gtab-badge" data-gtab-badge style={{ display: 'none' }}>0</span></button>
          <button type="button" className="subtab-btn active" data-growtab="build">🛠️ BUILD<span className="gtab-badge" data-gtab-badge style={{ display: 'none' }}>0</span></button>
        </div>
        <div className="build-seg-bar" id="buildSegBar" role="tablist" aria-label="Build sections">
          <button type="button" className="build-seg-btn active" data-buildtab="tree">🌳 TREE<span className="gtab-badge" data-btab-badge="tree" style={{ display: 'none' }}>0</span></button>
          <button type="button" className="build-seg-btn" data-buildtab="specials">⚡ SPECIALS<span className="gtab-badge" data-btab-badge="specials" style={{ display: 'none' }}>0</span></button>
          <button type="button" className="build-seg-btn" data-buildtab="finishers">💥 FINISHERS</button>
          <button type="button" className="build-seg-btn" data-buildtab="perks">✨ PERKS</button>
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
            <div className="pack-note" style={{'marginTop': '12px'}}>Finishers trigger on boss &amp; mini-boss KOs in the campaign and worlds — never in Endless, Boss Rush or Blitz. Land one to earn +20% bonus coins for that fight!</div>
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
          <button type="button" className="subtab-btn active" data-awtab="ach">🏆 ACHIEVEMENTS</button>
          <button type="button" className="subtab-btn" data-awtab="stats">📈 LIFETIME STATS</button>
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
            <div className="aw-sec">🏆 MODE RECORDS</div>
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
          <button type="button" className="subtab-btn active" data-qtab="daily">📜 DAILY</button>
          <button type="button" className="subtab-btn" data-qtab="weekly">🗓️ WEEKLY</button>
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
            <div className="help-h"><span>👊</span> 1 · AUTO SLAPS &amp; FRENZY</div>
            <ul className="help-bullets">
              <li><b>Auto-Slapping:</b> Your hands attack automatically and earn coins on every hit — even losses grow your wallet.</li>
              <li><b>Frenzy Mode:</b> Land hits to charge the Frenzy ring (misses caused by enemy effects charge at half rate). Tap to unleash <b>+50% DMG &amp; +30% Speed</b> for 10s.</li>
            </ul>
          </div>
          <div className="help-card">
            <div className="help-h"><span>📈</span> 2 · GROW ON THREE FRONTS</div>
            <ul className="help-bullets">
              <li><b>Attributes:</b> Permanent coin upgrades for Power, Speed, Crit, Defense &amp; Utility.</li>
              <li><b>Skill Tree:</b> Unlock <b>Second Hand</b> (#5) to double slap speed and <b>Precision Instinct</b> for glowing Weak Spots that hit for 2.5× on top of your crit multiplier.</li>
              <li><b>Level Perks:</b> Leveling up raises Max HP and grants passive combat perks (LV 2–50).</li>
            </ul>
          </div>
          <div className="help-card">
            <div className="help-h"><span>🗺️</span> 3 · STAGES, STARS &amp; HARD MODE</div>
            <ul className="help-bullets">
              <li><b>60 Campaign Foes:</b> Bosses guard each chapter pair and enrage below 40% HP.</li>
              <li><b>Clearance Stars:</b> Earn 1★–3★ per stage for up to <b>1.3× Coin Multipliers</b> and Stage 💎 rewards.</li>
              <li><b>🔥 Hard Mode:</b> Complete a stage group to unlock tougher rematches for all its foes, paying bonus coins and Gems.</li>
            </ul>
          </div>
          <div className="help-card">
            <div className="help-h"><span>⚡</span> 4 · SPECIALS &amp; HAND SKINS</div>
            <ul className="help-bullets">
              <li><b>Boss Specials:</b> Monkey (#10) drops Double Slap, Dark Knight (#20) drops Guard, Pharaoh (#40) drops Uppercut, Dragon Lord (#60) drops Coin Shower. Clearing World 1 (Ravana) drops the Referee's Whistle.</li>
              <li><b>Skins:</b> Visit <b>The Bazaar</b> to unlock hand skins with passive stats and a charged-slap special proc.</li>
            </ul>
          </div>
          <div className="help-card">
            <div className="help-h"><span>🎁</span> 5 · MODES, QUESTS &amp; WORLDS</div>
            <ul className="help-bullets">
              <li><b>Daily Rewards:</b> Clear #5 for the 7-Day Chest Calendar and #10 for Daily Quests &amp; Golden Blitz.</li>
              <li><b>Boss Rush &amp; Endless:</b> Climb waves or chain bosses with Hades-style Cornerman Draft buffs.</li>
              <li><b>Worlds &amp; Ember Shop:</b> Defeat Dragon Lord (#60) to enter Asura &amp; Shadow Realms for Soul Embers &amp; Relics.</li>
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
          <button type="button" className="subtab-btn active" data-goto="shop">🏪 BAZAAR</button>
          <button type="button" className="subtab-btn" data-goto="sanctuary" id="shopSanctuaryTab">🔥 EMBER SHOP</button>
        </div>
        <div className="shop-filter-bar" id="shopFilterBar" role="tablist">
          <button className="shop-filter-btn active" data-filter="all">⭐ FEATURED</button>
          <button className="shop-filter-btn" data-filter="skins">🥊 SKINS</button>
          <button className="shop-filter-btn" data-filter="gems">💎 GEMS</button>
          <button className="shop-filter-btn" data-filter="coins">🪙 COINS</button>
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
            <div className="shop-sandbox-tag">🛡️ GOOGLE PLAY & REVENUECAT SECURE</div>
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
          <div className="set-sec-head">🔊 AUDIO</div>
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

          <div className="set-sec-head">📖 GUIDE &amp; WALKTHROUGH</div>
          <div className="set-row">
            <div className="set-main"><div className="set-name">HOW TO PLAY</div><div className="set-desc">Quick visual rules for slapping, frenzy, stars &amp; bosses.</div></div>
            <button className="set-toggle" data-goto="help">READ</button>
          </div>
          <div className="set-row">
            <div className="set-main"><div className="set-name">GUIDED TOUR</div><div className="set-desc">Replay the step-by-step Growth &amp; Skills spotlight.</div></div>
            <button className="set-toggle" id="tutReplayBtn">START</button>
          </div>

          <div className="set-sec-head">🔔 NOTIFICATIONS</div>
          <div className="set-row">
            <div className="set-main"><div className="set-name">REMINDERS</div><div className="set-desc">Daily chest, quest resets, full mode charges &amp; 8h offline stash.</div></div>
            <button className="set-toggle" id="setNotifBtn" aria-pressed="true">ON</button>
          </div>

          <div className="set-sec-head">☁️ ACCOUNT &amp; DATA</div>
          <div className="set-row">
            <div className="set-main"><div className="set-name">CLOUD SAVE</div><div className="set-desc" id="cloudStatus">Progress lives on this device only.</div></div>
            <button className="set-toggle" id="cloudSyncBtn" style={{display: 'none'}}>SYNC</button>
            <button className="set-toggle" id="cloudGoogleBtn" style={{display: 'none'}}>LINK GOOGLE</button>
            <button className="set-toggle" id="cloudOutBtn" style={{display: 'none'}}>SIGN OUT</button>
          </div>
          <div className="set-row">
            <div className="set-main"><div className="set-name">🐞 DEBUG MODE</div><div className="set-desc">Playtest tools — unlocks, resource grants &amp; boss jumps.</div></div>
            <button className="set-toggle" id="dbgToggleBtn" aria-pressed="false">OFF</button>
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
              <button className="set-toggle" id="dbgFight49Btn">🐉 DRAGON</button>
              <button className="set-toggle" id="dbgFightW05Btn">👹 RAVANA</button>
              <button className="set-toggle" id="dbgFightW15Btn">🌑 DARK SLAPPER</button>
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

      <section id="pageRanks" className="page" aria-label="Weekly Leaderboards">
        <div className="sel-head">
          <button className="home-btn" data-goto="home" aria-label="Back to home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 11h2.7v9h5.3v-6h3v6h5.3v-9h2.7L12 3z" fill="currentColor"/></svg></button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="sel-title">WEEKLY RANKS</div>
            <div className="sel-sub" id="ranksHeaderSub">WEEKLY STANDINGS · RESETS MON 00:00</div>
          </div>
          <span className="ranks-sync-pill local" id="ranksSyncPill">📱 LOCAL</span>
        </div>
        <div className="subtab-bar" id="lbBoardTabs" role="tablist" aria-label="Leaderboard mode">
          <button type="button" className="subtab-btn active" data-lbtab="endless">🌊 ENDLESS</button>
          <button type="button" className="subtab-btn" data-lbtab="blitz">⚡ GOLDEN BLITZ</button>
        </div>
        <div id="ranksScroll">
          <div id="lbPrevRewardBanner" className="lb-prev-reward" style={{ display: 'none' }}></div>
          <div className="ranks-me-card" id="ranksMeCard">
            <div className="ranks-me-top">
              <div className="ranks-me-ident">
                <span className="ranks-me-rank" id="ranksMeRank">#—</span>
                <div className="ranks-me-text">
                  <div className="ranks-me-name" id="ranksMeName">Golden Slapper</div>
                  <div className="ranks-me-sub" id="ranksMeSub">No run posted this week</div>
                </div>
              </div>
              <div className="ranks-me-score" id="ranksMeScore">—</div>
            </div>
            <div className="ranks-qual-wrap">
              <div className="ranks-qual-head">
                <span id="ranksQualLabel">WEEKLY QUALIFY · WAVE 0 / 5</span>
                <span className="ranks-qual-reward" id="ranksQualReward">+10 💎 NEXT WEEK</span>
              </div>
              <div className="ranks-qual-bar"><i id="ranksQualFill" style={{ width: '0%' }}></i></div>
            </div>
            <div className="ranks-me-actions">
              <button type="button" className="ranks-act-btn secondary" id="ranksEditToggle" aria-expanded="false">✏️ TITLE</button>
              <button type="button" className="ranks-act-btn primary" id="ranksPlayBtn">▶ PLAY ENDLESS</button>
            </div>
          </div>

          <div className="ranks-title-drawer" id="ranksTitleDrawer" style={{ display: 'none' }}>
            <div className="ranks-drawer-head">
              <span>CHOOSE YOUR SLAP TITLE</span>
              <span className="ranks-title-preview" id="lbTitlePreview">Golden Slapper</span>
            </div>
            <div className="ranks-select-row">
              <select id="lbAdjSelect" aria-label="Title adjective"></select>
              <select id="lbNounSelect" aria-label="Title noun"></select>
            </div>
            <div id="lbEmblemRow" className="ranks-emblem-row" style={{ display: 'none' }}></div>
            <div className="ranks-drawer-actions">
              <button type="button" className="ranks-act-btn secondary" id="lbRerollBtn">🎲 REROLL</button>
              <button type="button" className="ranks-act-btn primary" id="lbSaveTitleBtn">SAVE TITLE</button>
            </div>
          </div>

          <div className="ranks-podium" id="lbPodium" style={{ display: 'none' }}></div>
          <div className="lb-rows" id="lbRows"></div>
          <div className="lb-meta" id="ranksFootNote">Flat weekly qualify reward (not rank-based): reach Endless Wave 5 or Blitz Tier 3 to claim +10 💎 next week. Resets Monday 00:00 local.</div>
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
          <div id="endFinisher" className="end-finisher" style={{'display': 'none'}}></div>
          <div className="end-stars-box" id="endStars" style={{'display': 'none'}}></div>
          <div className="end-unlock" id="endUnlock"></div>
          <div className="end-stats" id="endStats"></div>
          <div className="end-tip" id="endTip"></div>
          <div id="endHardHint" className="end-hard-hint" style={{'display': 'none'}}></div>
          </div>
          <div className="end-foot">
          <div id="endAdDoubleWrap" className="end-ad-double-wrap">
            <button className="end-ad-double-btn" id="endAdDoubleBtn" type="button">
              <span className="ead-icon">🎬</span>
              <span className="ead-text" id="endAdDoubleText">WATCH AD TO DOUBLE REWARDS</span>
              <span className="ead-bonus" id="endAdDoubleBonus">+0</span>
            </button>
          </div>
          <div id="endBossReviveWrap" className="end-boss-revive-wrap" style={{'display': 'none'}}>
            <button className="end-boss-revive-btn" id="endBossReviveBtn" type="button">💚 REVIVE · WATCH AD</button>
            <div className="end-boss-revive-sub" id="endBossReviveSub"></div>
          </div>
          <div className="end-ad-row">
            <div id="endBossDmgAdWrap" className="end-ad-cell" style={{'display': 'none'}}>
              <button className="end-boss-dmg-btn" id="endBossDmgAdBtn" type="button">⚡ 2X DAMAGE · AD</button>
            </div>
            <div id="endReviveWrap" className="end-ad-cell" style={{'display': 'none'}}>
              <button className="end-revive-btn" id="endReviveBtn" type="button">🎬 REVIVE · 50% HP</button>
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
          <div className="menu-tagline">★ TAP · SLAP · WIN! ★</div>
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
        </div>
      </div>

      <div id="chestModalOverlay" className="sheet-overlay chest-overlay" style={{ display: 'none' }} role="dialog" aria-label="7-Day Daily Rewards">
        <div className="chest-modal-card" id="chestModalCard">
          <div className="chest-modal-head">
            <span className="cm-title">🎁 7-DAY REWARDS</span>
            <button type="button" className="cm-close" id="chestModalClose" aria-label="Close">✕</button>
          </div>
          <div id="chestModalBody"></div>
        </div>
      </div>

      <div id="awayCard" role="dialog" aria-label="Offline earnings">
        <div className="away-inner">
          <div className="away-ico">🌙</div>
          <div className="away-head">WELCOME BACK!</div>
          <div className="away-sub" id="awayText"></div>
          <div className="away-amt" id="awayAmt"></div>
          <div className="away-miner-info" id="awayMinerInfo" style={{ display: 'none' }}></div>
          <div className="away-btns">
            <button id="awayClaim">CLAIM</button>
            <button id="awayDoubleBtn" className="away-double-btn">📺 2× AD</button>
            <button id="awayUnlockBtn" className="away-unlock-btn" style={{ display: 'none' }}>🔓 UNLOCK MINER · 💎 450</button>
          </div>
        </div>
      </div>

      <div id="playLoader" role="status" aria-label="Loading">
        <div className="pl-kicker">★ GET READY ★</div>
        <div className="pl-logo">IDLE<br /><span>SLAPPER</span></div>
      <img className="pl-hand" src="data:image/webp;base64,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" alt="" />
        <div className="pl-bar-wrap">
          <div className="pl-bar"><i id="playFill"></i></div>
        </div>
        <div className="pl-pct" id="playPct">0%</div>
        <div className="pl-tip" id="playTip">Sharpening the slaps…</div>
      </div>

<div id="introOverlay" role="dialog" aria-label="Welcome to Idle Slapper">
        <div className="intro-card" id="introCard">
          <div className="intro-k" id="introK">1 / 3</div>
          <div className="intro-ico" id="introIco">⚡</div>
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
            <span className="ad-badge">🎬 SPONSORED AD</span>
            <span className="ad-countdown" id="adCountdown">Reward in 2s</span>
          </div>
          <div className="ad-media-box">
            <div className="ad-screen-icon" id="adScreenIcon">📺</div>
            <div className="ad-sponsor-title" id="adSponsorTitle">Slap Master 3D</div>
            <div className="ad-tagline" id="adTagline">Maximum slaps. Zero cooldown. Play now!</div>
            <div className="ad-loading-dots"><span></span><span></span><span></span></div>
          </div>
          <div className="ad-progress-bar"><div className="ad-progress-fill" id="adProgressFill"></div></div>
          <button className="ctl-btn ad-claim-btn" id="adClaimBtn" style={{'display': 'none'}}>CLAIM REWARD ✕</button>
        </div>
      </div>

      <div id="mockCheckout" role="dialog" aria-label="Store checkout">
        <div className="mock-card">
          <div className="mock-badge">🛡️ SECURE CHECKOUT</div>
          <div className="mock-head">CONFIRM ORDER</div>
          <div className="mock-note" id="mockNote">Official Google Play & RevenueCat billing. Fast and secure 1-tap checkout.</div>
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
        <div className="bi-warn">⚠ BOSS FIGHT ⚠</div>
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

      <div id="rushTierOverlay" className="sig-intel" role="dialog" aria-label="Boss Rush tier">
        <div className="si-card rt-card">
          <div className="si-name">👑 BOSS RUSH</div>
          <div className="si-meta">PICK YOUR TIER · 1H COOLDOWN SHARED ACROSS TIERS</div>
          <div className="rt-list">
            <button className="rt-tier-btn camp" id="rtCampaign" type="button">
              <div className="rt-left"><span className="rt-t">👑 CAMPAIGN RUSH</span><span className="rt-s">Defeated Campaign Bosses · 5% corner heal</span></div>
              <span className="rt-mult">×2.00 · +5 💎</span>
            </button>
            <button className="rt-tier-btn asura" id="rtAsura" type="button">
              <div className="rt-left"><span className="rt-t">🔥 ASURA RUSH</span><span className="rt-s">Stage 20–60 Bosses + Asura Guardian · 0% heal</span></div>
              <span className="rt-mult">×2.50 · +10 💎 · +10 🔥</span>
            </button>
            <button className="rt-tier-btn shadow" id="rtShadow" type="button">
              <div className="rt-left"><span className="rt-t">🌑 SHADOW RUSH</span><span className="rt-s">All End-Game Bosses + Shadow Verse Bosses · 0% heal</span></div>
              <span className="rt-mult">×3.00 · +15 💎 · +20 🔥</span>
            </button>
          </div>
          <button className="ctl-btn rt-back-btn" id="rtBack" type="button">← BACK</button>
        </div>
      </div>

      <div id="skillRewardOverlay" role="dialog" aria-label="Skill reward" style={{'display': 'none'}}>
        <div className="sr-card">
          <div className="sr-badge">🏆 SKILL REWARD!</div>
          <div className="sr-title">YOU GOT A SKILL!</div>
          <div className="sr-ability">
            <div className="sr-icon"><img id="srIcon" alt="" /></div>
            <div>
              <div className="sr-new" id="srSource">GRUMPY TEDDY DEFEATED</div>
              <div className="sr-name" id="srName">Second Hand</div>
              <div className="sr-fx" id="srFx"></div>
            </div>
          </div>
          <button className="ctl-btn sr-claim" id="srClaimBtn" type="button">🎁 CLAIM IT</button>
          <div className="sr-hint">Your left hand joins the fight — slaps alternate L / R, doubling your cycle rate.</div>
        </div>
      </div>
      <div id="specialUnlockOverlay" role="dialog" aria-label="Special unlocked" style={{'display': 'none'}}>
        <div className="sr-card">
          <div className="sr-badge">⚡ NEW SPECIAL UNLOCKED!</div>
          <div className="sr-title">YOU GOT A SPECIAL!</div>
          <div className="sr-ability">
            <div className="sr-icon big"><img id="suIcon" alt="" /></div>
            <div>
              <div className="sr-new" id="suBoss">BOSS DEFEATED</div>
              <div className="sr-name" id="suName"></div>
              <div className="sr-fx" id="suFx"></div>
            </div>
          </div>
          <button className="ctl-btn sr-claim" id="suClaimBtn" type="button">⚡ CLAIM IT</button>
          <div className="sr-hint">Find it in the special rail during fights — cast it when its charge is full.</div>
        </div>
      </div>
      <div id="modeUnlockOverlay" role="dialog" aria-label="Mode unlocked" style={{'display': 'none'}}>
        <div className="sr-card">
          <div className="sr-badge">🎮 NEW MODE UNLOCKED!</div>
          <div className="sr-title">MODE UNLOCKED!</div>
          <div className="sr-ability">
            <div className="sr-icon big"><span id="muIcon" className="mu-ico"></span></div>
            <div>
              <div className="sr-new">FRESH WAY TO FIGHT</div>
              <div className="sr-name" id="muName"></div>
              <div className="sr-fx" id="muFx"></div>
            </div>
          </div>
          <button className="ctl-btn sr-claim" id="muPlayBtn" type="button">▶ PLAY NOW</button>
          <button className="ctl-btn mu-later" id="muLaterBtn" type="button">LATER</button>
          <div className="sr-hint">Find it any time under SPECIAL MODES on the hub — it wears a NEW badge until you play it.</div>
        </div>
      </div>
      <div id="draftOverlay" role="dialog" aria-label="Cornerman draft" style={{'display': 'none'}}>
        <div className="draft-card-wrap">
          <div className="draft-badge">🥊 YOUR CORNERMAN SAYS…</div>
          <div className="draft-title" id="draftTitle">PICK A FIGHT BUFF</div>
          <div className="draft-sub" id="draftSub">It lasts for the rest of this run.</div>
          <div className="draft-cards" id="draftCards"></div>
        </div>
      </div>

      <div id="modeResultOverlay" role="dialog" aria-label="Mode result" style={{'display': 'none'}}>
        <div className="mr-card">
          <div className="mr-badge" id="mrBadge">MODE RESULT</div>
          <div className="mr-head" id="mrHead">RESULT</div>
          <div className="mr-sub" id="mrSub"></div>
          <div className="mr-stats" id="mrStats"></div>
          <button className="ctl-btn mr-ad" id="mrAdDoubleBtn" type="button" style={{'display': 'none'}}>🎬 DOUBLE COINS (AD)</button>
          <button className="ctl-btn mr-ranks" id="mrRanksBtn" type="button" style={{'display': 'none'}}>🏅 WEEKLY RANKS</button>
          <button className="ctl-btn mr-primary" id="mrPrimaryBtn" type="button">CONTINUE</button>
          <button className="ctl-btn mr-home" id="mrHomeBtn" type="button">BACK TO HUB</button>
        </div>
      </div>
      <div id="phase2OfferOverlay" className="sheet-overlay" role="dialog" aria-label="Special offer" style={{ display: 'none' }}>
        <div className="mr-card phase2-offer-card">
          <div className="mr-badge" id="p2oBadge">🎁 BONUS OFFER</div>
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
          <div className="mr-badge">🐉 PRESTIGE-LITE · ASCENSION</div>
          <div className="mr-head" id="ascHead">DRAGON ASCENSION</div>
          <div className="mr-sub" id="ascSub">Reset the 60-stage campaign at higher scaling for permanent cumulative power!</div>
          <div className="p4-asc-box" id="ascPreviewBox"></div>
          <button className="ctl-btn mr-ad" id="ascConfirmBtn" type="button">🐉 ASCEND NOW (+10 💎)</button>
          <button className="ctl-btn mr-home" id="ascCloseBtn" type="button">NOT YET</button>
        </div>
      </div>
      <div id="eventOverlay" className="sheet-overlay" role="dialog" aria-label="Seasonal Event Week" style={{ display: 'none' }}>
        <div className="mr-card p4-modal-card">
          <div className="chest-modal-head">
            <span className="cm-title" id="evHeadTitle">🎉 SEASONAL EVENT</span>
            <button type="button" className="cm-close" id="evCloseBtn" aria-label="Close">✕</button>
          </div>
          <div className="ev-banner-box">
            <div className="ev-badge" id="evBadge">WEEKLY EVENT</div>
            <div className="ev-tagline" id="evTagline"></div>
            <div className="ev-wallet" id="evTokensVal">🎟️ 0 EVENT TOKENS</div>
          </div>
          <div className="ev-earn-box" id="evEarnBox"></div>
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
        <button id="hangDismiss" type="button" aria-label="Dismiss">✕</button>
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
                <span className="mr-sub" id="moreQuestsSub">🔒 DEFEAT THE MONKEY (#10)</span>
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
    </div>
    </>
  );
}
