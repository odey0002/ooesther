/* Auren prototype: navigation, modes carousel, activation state, pop-ups, splash. */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------------- data (copy and line breaks exactly as in the designs) ---------------- */
  const MODES = [
    {
      id: 'silence', name: 'Silence',
      icon: 'assets/icons/icon-silence.svg', w: 65, h: 59, dx: 0, dy: 0,
      title: 'Silence\nMode',
      desc: 'Creates a personal bubble of<br>silence. Only important sounds<br>pass through.',
      caption: 'Best for complete focus or quiet<br>environments',
    },
    {
      id: 'conversation', name: 'Conversation',
      icon: 'assets/icons/icon-conversation.svg', w: 55, h: 55, dx: 0, dy: 0,
      title: 'Conversation\n Mode',
      desc: 'Voice pass-through for natural<br>conversations.',
      caption: 'Perfect for chatting without removing<br>your device',
    },
    {
      id: 'focus', name: 'Focus',
      icon: 'assets/icons/icon-focus.svg', w: 54, h: 55, dx: 0, dy: 0,
      title: 'Focus\n Mode',
      desc: 'Blocks chatter.<br>Keeps ambient tones<br>soft and distant.',
      caption: 'Ideal for studying or deep work',
      // the Focus frame sits 1-2px higher than the others in the export
      btnNudge: -1, captionNudge: -2,
    },
    {
      id: 'adaptive', name: 'Adaptive',
      icon: 'assets/icons/icon-adaptive.svg', w: 73, h: 59, dx: 0, dy: 0,
      title: 'Adaptive\n Mode',
      desc: 'Auto adjusts based<br>on your<br>soundscape.',
      caption: 'Automatically adjusts based on your<br>surroundings',
      // line height now matches the other captions (the export's 16px was a Figma slip)
      captionNudge: -2,
    },
  ];
  const DOT_OPACITY = [1, 0.7, 0.4, 0.1];

  /* ---------------- state ---------------- */
  const state = {
    screen: 'home',
    index: 0,          // current card
    activeMode: null,  // id of the active mode, one at a time
  };

  /* ---------------- screens + nav ---------------- */
  const screens = {
    home: $('#screen-home'),
    modes: $('#screen-modes'),
    settings: $('#screen-settings'),
  };
  const navTabs = $$('.nav__tab');

  function go(name) {
    if (!screens[name] || name === state.screen) return;
    state.screen = name;
    for (const [key, el] of Object.entries(screens)) el.hidden = key !== name;
    for (const tab of navTabs) {
      const on = tab.dataset.go === name;
      tab.classList.toggle('is-active', on);
      if (on) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
    if (name === 'settings') $('#settings-scroll').scrollTop = 0;
  }
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-go]');
    if (target) go(target.dataset.go);
  });

  /* ---------------- glass buttons: Pressed while held ---------------- */
  const PRESSABLE = '.glass-btn, .outline-btn';
  function releaseAll() { $('.glass-btn.is-pressed, .outline-btn.is-pressed').forEach((b) => b.classList.remove('is-pressed')); }
  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest(PRESSABLE);
    if (btn && e.button === 0) btn.classList.add('is-pressed');
  });
  ['pointerup', 'pointercancel'].forEach((t) => document.addEventListener(t, releaseAll));
  document.addEventListener('pointerout', (e) => {
    const btn = e.target.closest && e.target.closest(PRESSABLE);
    if (btn && !btn.contains(e.relatedTarget)) btn.classList.remove('is-pressed');
  });
  document.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && e.target.matches?.(PRESSABLE)) e.target.classList.add('is-pressed');
  });
  document.addEventListener('keyup', releaseAll);

  /* ---------------- modes carousel ---------------- */
  const carousel = $('#carousel');
  const track = $('#carousel-track');
  const caption = $('#mode-caption');
  const SLIDE = 430;

  function buildCards() {
    MODES.forEach((m, i) => {
      const slide = document.createElement('div');
      slide.className = 'carousel__slide';
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'slide');
      slide.setAttribute('aria-label', `${i + 1} of ${MODES.length}: ${m.name} Mode`);
      slide.innerHTML = `
        <article class="card">
          <div class="card__border card__border--sharp" aria-hidden="true"></div>
          <div class="card__border card__border--soft" aria-hidden="true"></div>
          <div class="card__icon" aria-hidden="true">
            <img src="${m.icon}" width="${m.w}" height="${m.h}" alt="" style="transform:translate(${m.dx}px,${m.dy}px)" draggable="false">
          </div>
          <p class="card__status" aria-hidden="true">Active</p>
          <h2 class="card__title"><span class="card__name"></span><span class="sr-only card__sr-state"></span></h2>
          <p class="card__desc">${m.desc}</p>
          <button class="glass-btn card__btn" type="button" data-mode="${m.id}"
            ${m.btnNudge ? `style="margin-top:${m.btnNudge}px"` : ''}>Activate</button>
          <div class="card__dots">
            ${MODES.map((n, j) => `<button class="card__dot" type="button" data-dot="${j}" aria-label="Show ${n.name} Mode"
              style="--o:${DOT_OPACITY[Math.abs(i - j)]}" ${i === j ? 'aria-current="true"' : ''}></button>`).join('')}
          </div>
        </article>`;
      $('.card__name', slide).textContent = m.title;
      track.appendChild(slide);
    });
  }

  function setCaption(i, animate) {
    const m = MODES[i];
    const apply = () => {
      caption.innerHTML = m.caption;
      caption.style.marginTop = `${m.captionNudge || 0}px`;
      caption.style.lineHeight = m.captionLineHeight ? `${m.captionLineHeight}px` : '';
    };
    if (!animate || reduceMotion.matches) { apply(); return; }
    caption.classList.add('is-swapping');
    window.setTimeout(() => { apply(); caption.classList.remove('is-swapping'); }, 160);
  }

  function place(offset, animate) {
    const x = -state.index * SLIDE + offset;
    track.style.transition = animate && !reduceMotion.matches ? 'transform 380ms var(--ease-out)' : 'none';
    track.style.transform = `translate3d(${x}px,0,0)`;
  }

  function goTo(i, animate = true) {
    const next = Math.max(0, Math.min(MODES.length - 1, i));
    const changed = next !== state.index;
    state.index = next;
    place(0, animate);
    if (changed) setCaption(next, true);
    $$('.carousel__slide', track).forEach((s, k) => s.setAttribute('aria-hidden', k === next ? 'false' : 'true'));
    $$('.carousel__slide', track).forEach((s, k) => $$('button', s).forEach((b) => { b.tabIndex = k === next ? 0 : -1; }));
  }

  // swipe (pointer drag)
  let drag = null;
  carousel.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, t0: performance.now(), active: false, lastX: e.clientX, lastT: performance.now(), v: 0 };
  });
  carousel.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    const dy = e.clientY - drag.y0;
    if (!drag.active) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
      drag.active = true;
      carousel.classList.add('is-dragging');
      carousel.setPointerCapture(e.pointerId);
      releaseAll();
    }
    const now = performance.now();
    drag.v = (e.clientX - drag.lastX) / Math.max(1, now - drag.lastT);
    drag.lastX = e.clientX; drag.lastT = now;
    // rubber band past the first and last card
    const atEdge = (state.index === 0 && dx > 0) || (state.index === MODES.length - 1 && dx < 0);
    drag.dx = atEdge ? dx * 0.35 : dx;
    place(drag.dx, false);
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    carousel.classList.remove('is-dragging');
    if (!d.active) return;
    // swallow the click that follows a drag
    const swallow = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
    window.addEventListener('click', swallow, { capture: true, once: true });
    window.setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0);
    let next = state.index;
    if (d.dx < -60 || d.v < -0.35) next += 1;
    else if (d.dx > 60 || d.v > 0.35) next -= 1;
    if (next === state.index || next < 0 || next >= MODES.length) place(0, true);
    goTo(next, true);
  }
  carousel.addEventListener('pointerup', endDrag);
  carousel.addEventListener('pointercancel', endDrag);

  carousel.addEventListener('click', (e) => {
    const dot = e.target.closest('[data-dot]');
    if (dot) { goTo(Number(dot.dataset.dot)); return; }
    const btn = e.target.closest('[data-mode]');
    if (btn) toggleMode(btn.dataset.mode);
  });
  carousel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { goTo(state.index + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { goTo(state.index - 1); e.preventDefault(); }
  });
  // keep focus inside the visible card after a dot changes the card
  track.addEventListener('transitionend', () => {
    const active = document.activeElement;
    if (active && active.dataset && active.dataset.dot !== undefined) {
      const slide = $$('.carousel__slide', track)[state.index];
      const same = $(`[data-dot="${state.index}"]`, slide);
      if (same && !slide.contains(active)) same.focus({ preventScroll: true });
    }
  });

  /* ---------------- activation (one mode at a time) ---------------- */
  function renderActive() {
    $$('[data-mode]', track).forEach((b) => {
      const on = b.dataset.mode === state.activeMode;
      // on: outline "Turn off" + "Active" label; off: glass "Activate", no label
      b.classList.remove('is-pressed');
      b.classList.toggle('glass-btn', !on);
      b.classList.toggle('outline-btn', on);
      b.textContent = on ? 'Turn off' : 'Activate';
      const card = b.closest('.card');
      card.classList.toggle('is-on', on);
      $('.card__sr-state', card).textContent = on ? ', active' : '';
    });
    const mode = MODES.find((m) => m.id === state.activeMode);
    $('#current-mode').textContent = mode ? mode.name : 'None';
  }
  function toggleMode(id) {
    if (state.activeMode === id) {
      state.activeMode = null;      // tapping "Turn off" turns it off; no pop-up
      renderActive();
      return;
    }
    state.activeMode = id;
    const mode = MODES.find((m) => m.id === id);
    // the card (Active label, Turn off) and Home update only after the pop-up has closed
    openPopup('mode', `${mode.name} Mode is now active.`, `${mode.name} Mode, active`, renderActive);
  }

  /* ---------------- pop-ups ---------------- */
  const scrim = $('#scrim');
  const popup = $('#popup');
  const announcer = $('#announcer');
  const POPUP_MS = 2500;
  const FADE_MS = 250;
  let popupTimer = 0;
  let hideTimer = 0;
  let returnFocus = null;
  let afterClose = null;          // runs once the pop-up has fully faded out

  function runAfterClose() {
    const fn = afterClose;
    afterClose = null;
    if (fn) fn();
  }
  function openPopup(kind, text, spoken, onClosed) {
    window.clearTimeout(popupTimer);
    window.clearTimeout(hideTimer);
    runAfterClose();              // a pending update from an earlier pop-up is never lost
    afterClose = onClosed || null;
    const icon = $('#popup-icon');
    icon.innerHTML = '';
    icon.classList.toggle('is-pulse', kind === 'mode');
    icon.appendChild($(kind === 'mode' ? '#popup-pulse-icon' : '#popup-success-icon').content.cloneNode(true));
    const title = kind === 'mode' ? 'Mode Activated' : 'Success!';
    $('#popup-title').textContent = title;
    $('#popup-text').textContent = text;

    returnFocus = document.activeElement;
    for (const el of [...Object.values(screens), $('#nav')]) el.inert = true;
    scrim.hidden = false;
    popup.hidden = false;
    void popup.offsetWidth; // start the fade from 0
    scrim.classList.add('is-open');
    popup.classList.add('is-open');

    announcer.textContent = '';
    window.setTimeout(() => { announcer.textContent = spoken || `${title} ${text}`; }, 60);

    popupTimer = window.setTimeout(closePopup, POPUP_MS);
  }
  function closePopup() {
    if (popup.hidden || !popup.classList.contains('is-open')) return;
    window.clearTimeout(popupTimer);
    scrim.classList.remove('is-open');
    popup.classList.remove('is-open');
    hideTimer = window.setTimeout(() => {
      scrim.hidden = true;
      popup.hidden = true;
      for (const el of [...Object.values(screens), $('#nav')]) el.inert = false;
      runAfterClose();
      if (returnFocus && document.contains(returnFocus)) returnFocus.focus({ preventScroll: true });
    }, FADE_MS);
  }
  // tap anywhere closes it sooner
  [scrim, popup].forEach((el) => el.addEventListener('pointerdown', (e) => { e.preventDefault(); closePopup(); }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePopup(); });

  function announce(text) {
    announcer.textContent = '';
    window.setTimeout(() => { announcer.textContent = text; }, 60);
  }

  /* ---------------- home pulse engine ----------------
     Two looks, blended per frame by `mix` (0 = idle, 1 = full scan pulse):
       idle: slow, small breathe, rings stay split as designed, waveform drawn at lower amplitude
       full: the video pulse, 6s breathe with the second ring merging/splitting, 2.5s heartbeat draw
     The blend itself eases over BLEND_MS, so neither direction jumps. */
  const IDLE = { period: 9000, scaleMin: 0.96, wavePeriod: 4500, ampMin: 0.6, ampMax: 0.85, opacity: 0.8 };
  const FULL = { period: 6000, scaleMin: 0.75, wavePeriod: 2500, dashMin: 0.035 };
  const BLEND_MS = 1200;
  // merged scale + opacity of the inner rings (merge into the outer ring at r 141)
  const RINGS = [
    { el: $('.ring--mid'), merged: 1.185, op: 0.55 },
    { el: $('.ring--olive'), merged: 1.396, op: 0.45 },
    { el: $('.ring--inner'), merged: 1.72, op: 0.4 },
  ];
  const ringGroup = $('.pulse__rings');
  const wavePath = $('.pulse__wave path');
  const wave = (p) => 0.5 - 0.5 * Math.cos(2 * Math.PI * p);         // 0 -> 1 -> 0, ease in/out
  const easeIO = (x) => 0.5 - 0.5 * Math.cos(Math.PI * x);             // 0 -> 1, ease in/out
  const lerp = (a, b, t) => a + (b - a) * t;
  const pulse = { x: 0, target: 0, last: 0, fullStart: 0 };

  function drawFrame(now) {
    const dt = pulse.last ? now - pulse.last : 0;
    pulse.last = now;
    const step = dt / BLEND_MS;
    pulse.x = pulse.target > pulse.x ? Math.min(pulse.target, pulse.x + step) : Math.max(pulse.target, pulse.x - step);
    const m = easeIO(pulse.x);

    // idle clock (always running). Phase 0.5 = fully breathed out = the design frame.
    const ei = wave((now / IDLE.period) + 0.5);
    const idleScale = lerp(IDLE.scaleMin, 1, ei);
    const amp = lerp(IDLE.ampMin, IDLE.ampMax, wave(now / IDLE.wavePeriod));

    // full clock starts at mid-cycle (expanded, split, line fully drawn) so it meets idle where it is
    const tf = now - pulse.fullStart;
    const ef = wave(tf / FULL.period + 0.5);
    const fullScale = lerp(FULL.scaleMin, 1, ef);
    const q = ((tf / FULL.wavePeriod) + 0.5) % 1;
    let draw;
    if (q < 0.45) draw = lerp(FULL.dashMin, 1, easeIO(q / 0.45));
    else if (q < 0.55) draw = 1;
    else draw = lerp(1, FULL.dashMin, easeIO((q - 0.55) / 0.45));

    ringGroup.style.transform = `scale(${lerp(idleScale, fullScale, m).toFixed(4)})`;
    const merge = (1 - ef) * m;  // idle never merges
    for (const r of RINGS) {
      r.el.style.transform = `scale(${lerp(1, r.merged, merge).toFixed(4)})`;
      r.el.style.opacity = lerp(1, r.op, merge).toFixed(3);
    }
    wavePath.style.strokeDasharray = `${lerp(1, draw, m).toFixed(4)} 2`;
    wavePath.style.transform = `scaleY(${lerp(amp, 1, m).toFixed(4)})`;
    wavePath.style.opacity = lerp(IDLE.opacity, 1, m).toFixed(3);
  }
  function resetFrame() {   // reduced motion: the static design frame
    ringGroup.style.transform = '';
    for (const r of RINGS) { r.el.style.transform = ''; r.el.style.opacity = ''; }
    wavePath.style.strokeDasharray = '';
    wavePath.style.transform = '';
    wavePath.style.opacity = '';
  }
  function loop(now) {
    if (reduceMotion.matches) { resetFrame(); pulse.last = 0; }
    else if (!screens.home.hidden) drawFrame(now);
    else pulse.last = 0;
    window.requestAnimationFrame(loop);
  }
  window.requestAnimationFrame(loop);

  /* ---------------- scan flow ---------------- */
  const SCAN_MS = 6000;   // scan length; change here
  const scanBtn = $('#scan-btn');
  const hint = $('.home__hint');
  const HINT_IDLE = hint.innerHTML;
  let scanTimer = 0;
  state.scanning = false;

  function setScanUI(on) {
    state.scanning = on;
    scanBtn.textContent = on ? 'Stop Scan' : 'Scan Environment';
    scanBtn.classList.toggle('is-active', on);
    if (on) hint.textContent = 'Calibrating…';
    else hint.innerHTML = HINT_IDLE;
  }
  function startScan() {
    // restart the full clock only from rest; mid-blend it keeps running so nothing jumps
    if (pulse.x === 0) pulse.fullStart = performance.now();
    pulse.target = 1;
    setScanUI(true);
    announce('Calibrating…');
    scanTimer = window.setTimeout(finishScan, SCAN_MS);
  }
  function endScan() {
    window.clearTimeout(scanTimer);
    pulse.target = 0;          // calms back to idle over BLEND_MS
    setScanUI(false);
  }
  function finishScan() {
    endScan();
    openResult();
  }
  function cancelScan() {
    endScan();
    announce('Scan stopped.');
  }
  scanBtn.addEventListener('click', () => (state.scanning ? cancelScan() : startScan()));

  /* ---------------- scan result ----------------
     Sample results (no real detection), rotating on each completed scan.
     Conversation is never suggested: only the user knows when they want to talk. */
  const SCAN_RESULTS = [
    { db: 62, heard: 'Mostly chatter', mode: 'focus' },
    { db: 38, heard: 'Mostly quiet', mode: 'adaptive' },
    { db: 78, heard: 'Traffic and crowd', mode: 'silence' },
  ];
  let resultIndex = 0;
  let currentResult = null;
  const result = $('#result');
  const resultPrimary = $('#result-primary');
  const resultSecondary = $('#result-secondary');
  const setInert = (on) => { for (const el of [...Object.values(screens), $('#nav')]) el.inert = on; };

  function openResult() {
    const r = SCAN_RESULTS[resultIndex];
    resultIndex = (resultIndex + 1) % SCAN_RESULTS.length;
    const mode = MODES.find((m) => m.id === r.mode);
    const already = state.activeMode === r.mode;
    currentResult = { ...r, already };
    $('#result-line1').textContent = `${r.db} dB · ${r.heard}`;
    $('#result-mode-icon').src = mode.icon;
    $('#result-suggest-text').textContent = already ? `Already in ${mode.name} Mode` : `Suggested: ${mode.name} Mode`;
    resultPrimary.textContent = already ? 'Done' : `Activate ${mode.name}`;
    resultSecondary.hidden = already;

    setInert(true);
    scrim.hidden = false;
    result.hidden = false;
    void result.offsetWidth;
    scrim.classList.add('is-open');
    result.classList.add('is-open');
    resultPrimary.focus({ preventScroll: true });
  }
  // keepScrim: the dim stays on because Mode Activated follows straight away
  function closeResult(keepScrim) {
    if (result.hidden || !result.classList.contains('is-open')) return;
    result.classList.remove('is-open');
    $('#ambient-value').textContent = `${currentResult.db}dB`;   // either way, Home shows the new level
    if (!keepScrim) scrim.classList.remove('is-open');
    setInert(false);
    scanBtn.focus({ preventScroll: true });
    window.setTimeout(() => {
      result.hidden = true;
      if (!scrim.classList.contains('is-open')) scrim.hidden = true;
    }, FADE_MS);
  }
  function resultAccept() {
    if (currentResult.already) { closeResult(false); return; }
    const id = currentResult.mode;
    closeResult(true);
    state.activeMode = id;
    const mode = MODES.find((m) => m.id === id);
    // returns focus to Scan Environment; card and Home update after the pop-up closes
    openPopup('mode', `${mode.name} Mode is now active.`, `${mode.name} Mode, active`, renderActive);
  }
  resultPrimary.addEventListener('click', resultAccept);
  resultSecondary.addEventListener('click', () => closeResult(false));
  result.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); closeResult(false); return; }   // Esc = Not now / Done
    if (e.key !== 'Tab') return;
    const items = [resultPrimary, resultSecondary].filter((b) => !b.hidden);
    const i = items.indexOf(document.activeElement);
    e.preventDefault();
    items[(i + (e.shiftKey ? items.length - 1 : 1)) % items.length].focus();
  });

  /* ---------------- splash ---------------- */
  const splash = $('#splash');
  for (const el of [...Object.values(screens), $('#nav')]) el.inert = true;
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  const started = performance.now();
  fontsReady.then(() => {
    const wait = Math.max(0, 2000 - (performance.now() - started));
    window.setTimeout(() => {
      splash.classList.add('is-leaving');
      for (const el of [...Object.values(screens), $('#nav')]) el.inert = false;
      window.setTimeout(() => { splash.hidden = true; }, 650);
    }, wait);
  });

  /* ---------------- init ---------------- */
  buildCards();
  setCaption(0, false);
  goTo(0, false);
  renderActive();
})();

/* Fit the 430 x 932 phone inside a desktop window (opened from "View Prototype").
 * On real phones (430px or narrower) and inside the case-study frame it stays at 1. */
(() => {
  const stage = document.querySelector('.stage');
  const phone = document.getElementById('phone');
  const fit = () => {
    const wide = window.innerWidth > 430 && window.self === window.top;
    const s = wide ? Math.min(1, (window.innerHeight - 32) / 932, (window.innerWidth - 32) / 430) : 1;
    phone.style.transform = s < 1 ? `translate(-50%, -50%) scale(${s.toFixed(4)})` : '';
    stage.classList.toggle('is-fitted', s < 1);
  };
  fit();
  window.addEventListener('resize', fit);
})();
