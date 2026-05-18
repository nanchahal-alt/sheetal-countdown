/**
 * friend-countdown · script.js  v7
 */

/* ── Config ───────────────────────────────── */
const DEFAULT_ISO   = '2026-06-18T00:00:00+05:30'; // midnight IST
const JOURNEY_START = new Date('2026-05-18T00:00:00+05:30');
const LS_KEY   = 'sheetal-flight';
const LS_THEME = 'sheetal-theme';
const LS_MUSIC = 'sheetal-music';
const SPOTIFY_SRC = 'https://open.spotify.com/embed/track/5BKKKNwrebowaMoUdBaNby?utm_source=generator&theme=0';

let TARGET = new Date(DEFAULT_ISO);
let tzMode = 'EDT'; // default: Rhode Island

/* ── Time math ────────────────────────────── */
function remaining() {
  const diff = TARGET - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, mins: 0, secs: 0, over: true };
  return {
    days:  Math.floor(diff / 86400000),
    hours: Math.floor(diff / 3600000)  % 24,
    mins:  Math.floor(diff / 60000)    % 60,
    secs:  Math.floor(diff / 1000)     % 60,
    over:  false,
  };
}

function pad(n) { return String(n).padStart(2, '0'); }

function fmtDate(d, tz) {
  return d.toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', timeZone: tz,
  });
}

function fmtTime(d, tz) {
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric', minute: '2-digit', hour12: true, timeZone: tz,
  }).toLowerCase();
}

/* ── Meta line ────────────────────────────── */
const META = {
  EDT: (t) => `the wait ends → ${fmtDate(t,'America/New_York')} · ${fmtTime(t,'America/New_York')} edt`,
  IST: (t) => `the wait ends → ${fmtDate(t,'Asia/Kolkata')} · ${fmtTime(t,'Asia/Kolkata')} ist`,
};

function updateMeta() {
  const el = document.getElementById('metaLine');
  if (el) el.textContent = META[tzMode](TARGET);
}

/* ── Live ticker ──────────────────────────── */
const els = {
  days:  document.getElementById('cDays'),
  hours: document.getElementById('cHours'),
  mins:  document.getElementById('cMins'),
  secs:  document.getElementById('cSecs'),
  name:  document.getElementById('name'),
  kicker: document.getElementById('kicker'),
};

function tick() {
  const r = remaining();

  if (r.over) {
    if (els.days)   els.days.textContent  = '00';
    if (els.hours)  els.hours.textContent = '00';
    if (els.mins)   els.mins.textContent  = '00';
    if (els.secs)   els.secs.textContent  = '00';
    if (els.name)   els.name.textContent  = 'she\'s here. finally.';
    if (els.kicker) els.kicker.textContent = 'the wait is finally over.';
    document.title = 'sheetal is here! ✦';
    return;
  }

  if (els.days)  els.days.textContent  = pad(r.days);
  if (els.hours) els.hours.textContent = pad(r.hours);
  if (els.mins)  els.mins.textContent  = pad(r.mins);
  if (els.secs)  els.secs.textContent  = pad(r.secs);

  document.title = `${r.days}d ${pad(r.hours)}h ${pad(r.mins)}m · sheetal`;

  if (r.days === 0 && els.kicker) {
    els.kicker.textContent = 'almost! ek aur din.';
  }
}

/* ── Progress ─────────────────────────────── */
function initProgress() {
  const fill    = document.getElementById('progressFill');
  const dot     = document.getElementById('progressDot');
  const popup   = document.getElementById('bugPopup');
  if (!fill || !dot) return;

  const pct = Math.min(Math.max((Date.now() - JOURNEY_START) / (TARGET - JOURNEY_START), 0), 1);
  setTimeout(() => {
    fill.style.width = (pct * 100) + '%';
    dot.style.left   = (pct * 100) + '%';
    if (popup) popup.style.left = (pct * 100) + '%';
  }, 800);

  if (dot && popup) {
    const popupMessages = [
      'patience is a virtue.',
      'good things come to those who wait.',
      'the best is yet to come.',
      'worth the wait. probably.',
      'all good things take time.',
    ];
    let clickCount = 0;

    dot.addEventListener('mouseenter', () => popup.classList.add('is-visible'));
    dot.addEventListener('mouseleave', () => popup.classList.remove('is-visible'));
    dot.addEventListener('click', () => {
      clickCount = (clickCount + 1) % popupMessages.length;
      popup.textContent = popupMessages[clickCount];
      dot.classList.remove('is-scurrying');
      void dot.offsetWidth; // reflow to restart animation
      dot.classList.add('is-scurrying');
      dot.addEventListener('animationend', () => dot.classList.remove('is-scurrying'), { once: true });
    });
  }
}

/* ── Cursor ───────────────────────────────── */
function initCursor() {
  const cursor = document.getElementById('cursor');
  if (!cursor) return;

  let cx = -200, cy = -200, ax = -200, ay = -200;
  ;(function loop() {
    ax += (cx - ax) * 0.15;
    ay += (cy - ay) * 0.15;
    cursor.style.left = ax + 'px';
    cursor.style.top  = ay + 'px';
    requestAnimationFrame(loop);
  })();

  document.addEventListener('mousemove', e => { cx = e.clientX; cy = e.clientY; });

  document.querySelectorAll('.reel-item').forEach(el => {
    el.addEventListener('mouseenter', () => { cursor.classList.remove('is-num'); cursor.classList.add('is-img'); });
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-img'));
  });
}

/* ── Film reel ────────────────────────────── */
function initReel() {
  const reel   = document.getElementById('reel');
  const track  = document.getElementById('reelTrack');
  const ticker = document.getElementById('ticker');
  const cursor = document.getElementById('cursor');
  if (!reel || !track || !ticker) return;

  // Missing image fallback
  track.querySelectorAll('.reel-img').forEach(media => {
    const ph = media.nextElementSibling;
    const mark = () => { media.style.display = 'none'; if (ph) ph.classList.add('is-visible'); };
    if (media.tagName === 'IMG') {
      if (media.complete && media.naturalWidth === 0) mark();
      media.addEventListener('error', mark);
    } else if (media.tagName === 'VIDEO') {
      media.addEventListener('error', mark);
    }
  });

  // Duplicate for seamless loop
  const originals = [...track.children];
  originals.forEach(item => track.appendChild(item.cloneNode(true)));

  // Measure exact pixel width after layout, inject precise keyframe
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const gap  = 6;
    const itemW = originals[0].getBoundingClientRect().width;
    const setW  = originals.length * (itemW + gap);

    let style = document.getElementById('reel-kf');
    if (!style) { style = document.createElement('style'); style.id = 'reel-kf'; document.head.appendChild(style); }
    style.textContent = `@keyframes reelLoop{from{transform:translateX(0)}to{transform:translateX(-${setW}px)}}`;
    track.style.animation = `reelLoop ${setW / 80}s linear infinite`;
  }));

  const show = () => {
    reel.classList.add('is-playing');
    if (cursor) cursor.classList.add('is-num');
  };
  const hide = () => {
    reel.classList.remove('is-playing');
    if (cursor) cursor.classList.remove('is-num');
  };

  ticker.addEventListener('mouseenter', show);
  ticker.addEventListener('mouseleave', hide);
  ticker.addEventListener('touchstart', e => {
    e.preventDefault();
    reel.classList.contains('is-playing') ? hide() : show();
  }, { passive: false });
}

/* ── Timezone toggle ──────────────────────── */
function initTzToggle() {
  const btns = document.querySelectorAll('.tz-opt');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      tzMode = btn.dataset.tz;
      btns.forEach(b => b.classList.toggle('tz-opt--active', b.dataset.tz === tzMode));
      updateMeta();
    });
  });
  // Set EDT active on load
  btns.forEach(b => b.classList.toggle('tz-opt--active', b.dataset.tz === tzMode));
}

/* ── Theme toggle ─────────────────────────── */
const MOON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
const SUN_SVG  = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;

function initTheme() {
  const btn  = document.getElementById('themeBtn');
  const icon = document.getElementById('themeIcon');
  const html = document.documentElement;

  const stored = localStorage.getItem(LS_THEME);
  let dark = stored === null ? true : stored === 'dark';

  const apply = () => {
    html.setAttribute('data-theme', dark ? 'dark' : 'light');
    icon.innerHTML = dark ? SUN_SVG : MOON_SVG;
  };
  apply();

  btn.addEventListener('click', () => {
    dark = !dark;
    apply();
    localStorage.setItem(LS_THEME, dark ? 'dark' : 'light');
  });
}

/* ── Music ────────────────────────────────── */
function initMusic() {
  const bar   = document.getElementById('musicBar');
  const btn   = document.getElementById('musicBtn');
  const wrap  = document.getElementById('spotifyWrap');
  const frame = document.getElementById('spotifyFrame');
  if (!bar || !btn) return;

  let loaded = false;

  const showBar = () => bar.classList.add('is-visible');

  const openPlayer = () => {
    if (!loaded) {
      frame.src = SPOTIFY_SRC + '&autoplay=1';
      loaded = true;
    }
    wrap.classList.add('is-open');
    btn.classList.add('is-playing');
  };

  btn.addEventListener('click', () => {
    if (wrap.classList.contains('is-open')) {
      wrap.classList.remove('is-open');
      btn.classList.remove('is-playing');
    } else {
      openPlayer();
    }
  });

  if (localStorage.getItem(LS_MUSIC) === 'true') showBar();

  window.__startMusic = () => {
    localStorage.setItem(LS_MUSIC, 'true');
    showBar();
    openPlayer();
  };
}

function initModal() {
  const overlay    = document.getElementById('modalOverlay');
  const btnFlight  = document.getElementById('btnFlight');
  const btnClose   = document.getElementById('modalClose');
  const btnSave    = document.getElementById('modalSave');
  const btnReset   = document.getElementById('modalReset');
  const inputNo    = document.getElementById('flightNo');
  const segDay     = document.getElementById('segDay');
  const segMonth   = document.getElementById('segMonth');
  const segYear    = document.getElementById('segYear');
  const segHH      = document.getElementById('segHH');
  const segMM      = document.getElementById('segMM');
  const savedMsg   = document.getElementById('modalSaved');
  const btnLabel   = document.getElementById('btnFlightLabel');
  if (!overlay) return;

  // Auto-advance between segments
  const advance = (el, maxLen, next) => el && el.addEventListener('input', () => {
    if (String(el.value).length >= maxLen && next) next.focus();
  });
  advance(segDay,   2, segMonth);
  advance(segMonth, 2, segYear);
  advance(segYear,  4, segHH);
  advance(segHH,    2, segMM);

  // Restore saved
  const raw = localStorage.getItem(LS_KEY);
  if (raw) {
    try {
      const { arrivalISO, flightNo } = JSON.parse(raw);
      TARGET = new Date(arrivalISO);
      if (flightNo) {
        if (inputNo)  inputNo.value = flightNo;
        if (btnLabel) btnLabel.textContent = flightNo + ' ✈';
      }
      if (arrivalISO) {
        const d  = new Date(arrivalISO);
        const yy = d.toLocaleString('en-CA', { timeZone:'Asia/Kolkata', year:'numeric' });
        const mm = d.toLocaleString('en-CA', { timeZone:'Asia/Kolkata', month:'2-digit' });
        const dd = d.toLocaleString('en-CA', { timeZone:'Asia/Kolkata', day:'2-digit' });
        const hm = d.toLocaleTimeString('en-GB', { timeZone:'Asia/Kolkata', hour:'2-digit', minute:'2-digit', hour12:false });
        if (segDay)   segDay.value   = parseInt(dd);
        if (segMonth) segMonth.value = parseInt(mm);
        if (segYear)  segYear.value  = yy;
        if (segHH && segMM) { const [h, m] = hm.split(':'); segHH.value = parseInt(h); segMM.value = parseInt(m); }
      }
    } catch {}
  }

  const open  = () => overlay.classList.add('is-open');
  const close = () => { overlay.classList.remove('is-open'); savedMsg.classList.remove('is-visible'); };

  btnFlight.addEventListener('click', open);
  btnClose.addEventListener('click', close);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  btnSave.addEventListener('click', () => {
    const day   = String(segDay   ? segDay.value   : '').padStart(2, '0');
    const month = String(segMonth ? segMonth.value : '').padStart(2, '0');
    const year  = segYear  ? segYear.value  : '';
    const hh    = String(segHH ? (segHH.value || 0) : 0).padStart(2, '0');
    const mm    = String(segMM ? (segMM.value || 0) : 0).padStart(2, '0');
    if (!day || !month || !year) return;
    const iso = `${year}-${month}-${day}T${hh}:${mm}:00+05:30`;
    const t   = new Date(iso);
    if (isNaN(t)) return;
    TARGET = t;
    const flightNo = (inputNo ? inputNo.value : '').trim();
    localStorage.setItem(LS_KEY, JSON.stringify({ arrivalISO: iso, flightNo }));
    if (btnLabel) btnLabel.textContent = flightNo ? flightNo + ' ✈' : 'i need your eta ✈';
    updateMeta();
    tick();
    initProgress();
    savedMsg.classList.add('is-visible');
    setTimeout(() => savedMsg.classList.remove('is-visible'), 2500);
    if (typeof window.__startMusic === 'function') window.__startMusic();
  });

  btnReset.addEventListener('click', () => {
    localStorage.removeItem(LS_KEY);
    TARGET = new Date(DEFAULT_ISO);
    if (segDay)   segDay.value   = 18;
    if (segMonth) segMonth.value = 6;
    if (segYear)  segYear.value  = 2026;
    if (segHH)    segHH.value    = 0;
    if (segMM)    segMM.value    = 0;
    if (inputNo)  inputNo.value  = '';
    if (btnLabel) btnLabel.textContent = 'i need your eta ✈';
    updateMeta();
    tick();
    initProgress();
    savedMsg.classList.add('is-visible');
    setTimeout(() => savedMsg.classList.remove('is-visible'), 2000);
  });
}

/* ── Boot ─────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  tick();
  setInterval(tick, 1000);
  updateMeta();
  initTheme();
  initTzToggle();
  initCursor();
  initProgress();
  initReel();
  initMusic();
  initModal();
});
