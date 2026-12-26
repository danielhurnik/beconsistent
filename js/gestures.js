// Dotyková gesta pro mobil: podržení s opakováním, dlouhý stisk, swipe,
// tažení od okraje zpět, stažení sheetu dolů, přetahování pořadí.
// Vše přes delegaci na document, protože appka DOM často překresluje.

// ---------- potlačení kliku po gestu ----------
let suppress = false;
let suppressTimer = null;
document.addEventListener('click', (e) => {
  if (!suppress) return;
  suppress = false;
  e.stopPropagation();
  e.preventDefault();
}, true);
export function suppressClick() {
  suppress = true;
  clearTimeout(suppressTimer);
  suppressTimer = setTimeout(() => { suppress = false; }, 350);
}
// nový dotyk = staré potlačení už neplatí
document.addEventListener('pointerdown', () => { suppress = false; }, true);
// akce po gestu až po případném kliku (jinak by překreslení zahodilo cíl kliku)
const later = (fn) => setTimeout(fn, 0);

// iOS: :active stavy fungují jen s touchstart listenerem
document.addEventListener('touchstart', () => {}, { passive: true });

// Když běží horizontální gesto (nebo tažení), stránka se nesmí hýbat svisle.
let lockPage = false;
// Stránka (root) se nesmí nikdy posunout: povolíme jen scroll uvnitř prvku,
// který opravdu scrollovat umí a ještě není na kraji. Jinak preventDefault.
let touchY0 = 0;
document.addEventListener('touchstart', (e) => { touchY0 = e.touches[0]?.clientY || 0; }, { passive: true });
document.addEventListener('touchmove', (e) => {
  if (!e.cancelable) return;
  if (lockPage) { e.preventDefault(); return; }
  if (e.touches.length > 1) return; // pinch zoom nechej
  const dy = e.touches[0].clientY - touchY0;
  for (let el = e.target; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return;
    const oy = getComputedStyle(el).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
      const atTop = el.scrollTop <= 0;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
      if ((dy > 0 && atTop) || (dy < 0 && atBottom)) e.preventDefault();
      return;
    }
  }
  e.preventDefault();
}, { passive: false });
const releasePage = () => { lockPage = false; };
// Rozhodnutí směru: musí to být jasně do strany, ne drobné cuknutí.
const LOCK_DIST = 10;
const lockDir = (dx, dy) => (Math.abs(dx) > Math.abs(dy) * 1.6 ? 'x' : 'y');

// ---------- haptika ----------
// Android: Vibration API. iOS 18+: trik se skrytým přepínačem (<input switch>), který Safari doprovází haptikou.
let hapticLabel = null;
export function haptic(kind = 'light') {
  if (navigator.vibrate) { navigator.vibrate(kind === 'heavy' ? 25 : kind === 'success' ? [12, 60, 18] : 8); return; }
  try {
    if (!hapticLabel) {
      hapticLabel = document.createElement('label');
      hapticLabel.setAttribute('aria-hidden', 'true');
      hapticLabel.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden';
      const inp = document.createElement('input');
      inp.type = 'checkbox';
      inp.setAttribute('switch', '');
      inp.tabIndex = -1;
      hapticLabel.appendChild(inp);
      document.body.appendChild(hapticLabel);
    }
    hapticLabel.click();
  } catch { /* nepodporováno */ }
}

// ---------- podržení s opakováním (± tlačítka) ----------
export function initHoldRepeat(onStep, onEnd) {
  let el = null, timer = null, count = 0;
  const stop = () => {
    clearTimeout(timer);
    timer = null;
    if (el && count > 0) { suppressClick(); const e2 = el; later(() => onEnd(e2)); }
    el = null; count = 0;
    releasePage();
  };
  document.addEventListener('pointerdown', (e) => {
    const t = e.target.closest('[data-hold]');
    if (!t || t.disabled) return;
    el = t; count = 0;
    lockPage = true;
    timer = setTimeout(function loop() {
      if (!el) return;
      count++;
      onStep(el);
      if (count % 2 === 1) haptic();
      timer = setTimeout(loop, Math.max(45, 170 - count * 14));
    }, 380);
  });
  document.addEventListener('pointerup', stop, true);
  document.addEventListener('pointercancel', stop, true);
}

// ---------- dlouhý stisk ----------
export function initLongPress(onLong) {
  let t = null, timer = null, sx = 0, sy = 0;
  const cancel = () => { clearTimeout(timer); timer = null; t?.classList.remove('pressing'); t = null; };
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('[data-long]');
    if (!el || e.target.closest('input, [data-hold], [data-handle]')) return;
    t = el; sx = e.clientX; sy = e.clientY;
    el.classList.add('pressing');
    timer = setTimeout(() => {
      timer = null;
      el.classList.remove('pressing');
      haptic('heavy');
      suppressClick();
      later(() => onLong(el));
      t = null;
    }, 480);
  });
  document.addEventListener('pointermove', (e) => {
    if (timer && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) cancel();
  }, { passive: true });
  document.addEventListener('pointerup', cancel, true);
  document.addEventListener('pointercancel', cancel, true);
  document.addEventListener('contextmenu', (e) => { if (e.target.closest('[data-long]')) e.preventDefault(); });
}

// ---------- horizontální swipe na oblasti [data-swipe] ----------
// Obsah jede 1:1 s prstem. Po puštění: dost daleko / dost rychle → odjede
// rychlostí prstu a nový obsah plynule přijede z druhé strany. Jinak se
// pružně vrátí. Když na tu stranu nic není, táhne se jen s odporem (gumička).
const EASE_OUT = 'cubic-bezier(.2, .8, .25, 1)';
const EASE_SPRING = 'cubic-bezier(.3, 1.25, .5, 1)';
export function initSwipe(onSwipe, canSwipe = () => true) {
  let s = null;
  document.addEventListener('pointerdown', (e) => {
    const t = e.target.closest('[data-swipe]');
    if (!t || e.target.closest('input, [data-hold], [data-handle], .seg')) return;
    if (e.clientX < 24) return; // okraj patří gestu zpět
    t.getAnimations?.().forEach((an) => an.cancel());
    s = { t, kind: t.dataset.swipe, x0: e.clientX, y0: e.clientY, id: e.pointerId, x: 0, lock: null, w: t.getBoundingClientRect().width, samples: [] };
  });
  document.addEventListener('pointermove', (e) => {
    if (!s || e.pointerId !== s.id) return;
    const dx = e.clientX - s.x0, dy = e.clientY - s.y0;
    if (!s.lock && Math.hypot(dx, dy) > LOCK_DIST) { s.lock = lockDir(dx, dy); if (s.lock === 'x') lockPage = true; }
    if (s.lock !== 'x') return;
    const dir = dx < 0 ? 'left' : 'right';
    s.can = canSwipe(dir, s.t);
    // gumička, když na tu stranu nic není
    s.x = s.can ? dx : Math.sign(dx) * Math.pow(Math.abs(dx), 0.75);
    s.t.style.transition = 'none';
    s.t.style.transform = `translate3d(${s.x}px,0,0)`;
    const now = performance.now();
    s.samples.push([now, dx]);
    while (s.samples.length > 2 && now - s.samples[0][0] > 90) s.samples.shift();
  }, { passive: true });
  const end = (e, cancelled) => {
    if (!s || (e && e.pointerId !== s.id)) return;
    const { t, x, lock, w, samples, kind, can } = s;
    s = null;
    releasePage();
    if (lock !== 'x') return;
    suppressClick();
    t.style.transition = '';
    t.style.transform = '';
    const [a0, a1] = [samples[0], samples[samples.length - 1]];
    const v = a0 && a1 && a1[0] > a0[0] ? (a1[1] - a0[1]) / (a1[0] - a0[0]) : 0; // px/ms
    const dir = x < 0 ? 'left' : 'right';
    const commit = !cancelled && can && (Math.abs(x) > w * 0.3 || (Math.abs(v) > 0.35 && Math.sign(v) === Math.sign(x) && Math.abs(x) > 24));
    if (!commit) {
      t.animate([{ transform: `translate3d(${x}px,0,0)` }, { transform: 'translate3d(0,0,0)' }], { duration: 380, easing: EASE_SPRING });
      return;
    }
    haptic();
    const outX = dir === 'left' ? -w : w;
    const dist = Math.abs(outX - x);
    const dur = Math.max(110, Math.min(240, dist / Math.max(Math.abs(v), 1.4)));
    const out = t.animate(
      [{ transform: `translate3d(${x}px,0,0)`, opacity: 1 }, { transform: `translate3d(${outX}px,0,0)`, opacity: 0.2 }],
      { duration: dur, easing: 'cubic-bezier(.25,.6,.4,1)', fill: 'forwards' },
    );
    out.onfinish = () => {
      onSwipe(dir, t);
      const n = document.querySelector(`[data-swipe="${kind}"]`);
      if (!n) return;
      n.animate(
        [{ transform: `translate3d(${-outX * 0.45}px,0,0)`, opacity: 0 }, { transform: 'translate3d(0,0,0)', opacity: 1 }],
        { duration: 340, easing: EASE_OUT },
      );
    };
  };
  document.addEventListener('pointerup', (e) => end(e, false), true);
  document.addEventListener('pointercancel', (e) => end(e, true), true);
}

// ---------- tažení od levého okraje = zpět ----------
export function initEdgeBack(enabled, onBack) {
  let s = null;
  const app = () => document.getElementById('app');
  document.addEventListener('pointerdown', (e) => {
    if (e.clientX > 22 || !enabled() || document.querySelector('.sheet, .rest')) return;
    app().getAnimations?.().forEach((an) => an.cancel());
    s = { x0: e.clientX, y0: e.clientY, id: e.pointerId, x: 0, lock: null, samples: [] };
  });
  document.addEventListener('pointermove', (e) => {
    if (!s || e.pointerId !== s.id) return;
    const dx = e.clientX - s.x0, dy = e.clientY - s.y0;
    if (!s.lock && Math.hypot(dx, dy) > LOCK_DIST) { s.lock = dx > 0 && lockDir(dx, dy) === 'x' ? 'x' : 'y'; if (s.lock === 'x') lockPage = true; }
    if (s.lock !== 'x') return;
    s.x = Math.max(0, dx);
    const a = app();
    a.style.transition = 'none';
    a.style.transform = `translate3d(${s.x}px,0,0)`;
    document.body.classList.add('edge-back');
    const now = performance.now();
    s.samples.push([now, dx]);
    while (s.samples.length > 2 && now - s.samples[0][0] > 90) s.samples.shift();
  }, { passive: true });
  const end = (e, cancelled) => {
    if (!s || (e && e.pointerId !== s.id)) return;
    const { x, lock, samples } = s;
    s = null;
    releasePage();
    document.body.classList.remove('edge-back');
    if (lock !== 'x') return;
    const a = app();
    a.style.transition = '';
    a.style.transform = '';
    const [a0, a1] = [samples[0], samples[samples.length - 1]];
    const v = a0 && a1 && a1[0] > a0[0] ? (a1[1] - a0[1]) / (a1[0] - a0[0]) : 0;
    const w = window.innerWidth;
    suppressClick();
    if (!cancelled && (x > w * 0.33 || (v > 0.4 && x > 30))) {
      haptic();
      const out = a.animate([{ transform: `translate3d(${x}px,0,0)` }, { transform: `translate3d(${w}px,0,0)` }],
        { duration: Math.max(120, Math.min(240, (w - x) / Math.max(v, 1.4))), easing: 'cubic-bezier(.25,.6,.4,1)', fill: 'forwards' });
      out.onfinish = () => {
        onBack();
        out.cancel();
        a.animate([{ transform: 'translate3d(-30%,0,0)', opacity: 0 }, { transform: 'translate3d(0,0,0)', opacity: 1 }], { duration: 320, easing: EASE_OUT });
      };
    } else {
      a.animate([{ transform: `translate3d(${x}px,0,0)` }, { transform: 'translate3d(0,0,0)' }], { duration: 360, easing: EASE_SPRING });
    }
  };
  document.addEventListener('pointerup', (e) => end(e, false), true);
  document.addEventListener('pointercancel', (e) => end(e, true), true);
}

// ---------- stažení sheetu dolů = zavřít ----------
export function initSheetDrag(onClose) {
  let s = null;
  document.addEventListener('pointerdown', (e) => {
    const zone = e.target.closest('.sheet .grabber, .sheet .sheet-hd');
    if (!zone || e.target.closest('button:not(.grabber)')) return;
    const sheet = zone.closest('.sheet');
    s = { sheet, y: e.clientY, id: e.pointerId, dy: 0, t0: performance.now(), bd: sheet.previousElementSibling };
    lockPage = true;
    sheet.style.transition = 'none';
  });
  document.addEventListener('pointermove', (e) => {
    if (!s || e.pointerId !== s.id) return;
    s.dy = Math.max(0, e.clientY - s.y);
    s.sheet.style.transform = `translateY(${s.dy}px)`;
    if (s.bd?.classList.contains('backdrop')) s.bd.style.opacity = String(1 - Math.min(1, s.dy / 400));
  }, { passive: true });
  const end = (e) => {
    if (!s || (e && e.pointerId !== s.id)) return;
    const { sheet, dy, t0, bd } = s;
    s = null;
    releasePage();
    const fast = dy / (performance.now() - t0) > 0.6;
    sheet.style.transition = 'transform .22s cubic-bezier(.2,.8,.2,1)';
    if (dy > 110 || (fast && dy > 40)) {
      sheet.style.transform = 'translateY(100%)';
      if (bd) { bd.style.transition = 'opacity .22s'; bd.style.opacity = '0'; }
      suppressClick();
      setTimeout(() => onClose(sheet), 200);
    } else {
      sheet.style.transform = '';
      if (bd) bd.style.opacity = '';
    }
  };
  document.addEventListener('pointerup', end, true);
  document.addEventListener('pointercancel', end, true);
}

// ---------- přetahování pořadí ([data-reorder-list] > [data-reorder-item] s [data-handle]) ----------
export function initReorder(onCommit) {
  let s = null;
  document.addEventListener('pointerdown', (e) => {
    const handle = e.target.closest('[data-handle]');
    if (!handle) return;
    const row = handle.closest('[data-reorder-item]');
    const list = row?.closest('[data-reorder-list]');
    if (!row || !list) return;
    e.preventDefault();
    const rows = [...list.querySelectorAll(':scope > [data-reorder-item]')];
    const from = rows.indexOf(row);
    const rects = rows.map((r) => r.getBoundingClientRect());
    s = { row, rows, rects, from, to: from, y: e.clientY, id: e.pointerId, list };
    try { handle.setPointerCapture(e.pointerId); } catch { /* */ }
    row.classList.add('dragging');
    list.classList.add('reordering');
    lockPage = true;
    haptic('heavy');
  });
  document.addEventListener('pointermove', (e) => {
    if (!s || e.pointerId !== s.id) return;
    const dy = e.clientY - s.y;
    const { rows, rects, from, row } = s;
    row.style.transform = `translateY(${dy}px)`;
    const center = rects[from].top + rects[from].height / 2 + dy;
    let to = 0;
    rects.forEach((r, i) => { if (i !== from && center > r.top + r.height / 2) to++; });
    if (to !== s.to) { s.to = to; haptic(); }
    const h = rects[from].height;
    rows.forEach((r, i) => {
      if (i === from) return;
      let shift = 0;
      if (from < to && i > from && i <= to) shift = -h;
      if (from > to && i < from && i >= to) shift = h;
      r.style.transform = shift ? `translateY(${shift}px)` : '';
    });
  });
  const end = (e) => {
    if (!s || (e && e.pointerId !== s.id)) return;
    const { rows, row, from, to, list } = s;
    s = null;
    releasePage();
    rows.forEach((r) => { r.style.transform = ''; });
    row.classList.remove('dragging');
    list.classList.remove('reordering');
    suppressClick();
    if (to !== from) { haptic('success'); later(() => onCommit(from, to, list)); }
  };
  document.addEventListener('pointerup', end, true);
  document.addEventListener('pointercancel', end, true);
}

// ---------- tab bar: podrž a táhni (jako iOS) ----------
// Chytíš pilulku → jede s prstem přesně z místa, kde je (žádný skok).
// Chytíš jiný tab → pilulka k prstu plynule doklouže. Pustíš → dojede na tab.
export function initTabScrub(navSel, onSelect) {
  let s = null;
  const tabsOf = (nav) => [...nav.querySelectorAll('a[data-tab]')];
  const pillOf = (nav) => nav.querySelector('.nav-pill');
  const pillLeft = (pill) => { const m = getComputedStyle(pill).transform; return m && m !== 'none' ? new DOMMatrix(m).m41 : 0; };
  const local = (nav, x) => { const nr = nav.getBoundingClientRect(); const k = nr.width / nav.offsetWidth || 1; return (x - nr.left) / k; };
  const indexAtLeft = (tabs, left) => {
    const c = left + tabs[0].offsetWidth / 2;
    let best = 0, dist = Infinity;
    tabs.forEach((t, i) => { const d = Math.abs(t.offsetLeft + t.offsetWidth / 2 - c); if (d < dist) { dist = d; best = i; } });
    return best;
  };
  const clampLeft = (tabs, left) => Math.min(tabs[tabs.length - 1].offsetLeft, Math.max(tabs[0].offsetLeft, left));
  document.addEventListener('pointerdown', (e) => {
    const nav = e.target.closest(navSel);
    if (!nav || nav.hidden) return;
    const tabs = tabsOf(nav), pill = pillOf(nav);
    if (!pill || !tabs.length) return;
    try { nav.setPointerCapture(e.pointerId); } catch { /* */ }
    const w = tabs[0].offsetWidth;
    const cur = pillLeft(pill);
    const lx = local(nav, e.clientX);
    const onPill = lx >= cur && lx <= cur + w;
    s = { nav, pill, id: e.pointerId, grab: onPill ? lx - cur : w / 2, t0: performance.now(), left: cur };
    if (!onPill) {
      s.left = clampLeft(tabs, lx - w / 2);
      pill.style.transition = 'transform .26s cubic-bezier(.2,.8,.2,1)';
      pill.style.transform = `translateX(${s.left}px)`;
    }
    s.idx = indexAtLeft(tabs, s.left);
    nav.classList.add('scrubbing');
    lockPage = true;
    tabs.forEach((t, i) => t.classList.toggle('hover', i === s.idx));
  });
  document.addEventListener('pointermove', (e) => {
    if (!s || e.pointerId !== s.id) return;
    const tabs = tabsOf(s.nav);
    s.left = clampLeft(tabs, local(s.nav, e.clientX) - s.grab);
    // po doklouznutí k prstu už jede 1:1
    if (performance.now() - s.t0 > 200) s.pill.style.transition = 'none';
    s.pill.style.transform = `translateX(${s.left}px)`;
    const idx = indexAtLeft(tabs, s.left);
    if (idx !== s.idx) {
      s.idx = idx;
      haptic();
      tabs.forEach((t, i) => t.classList.toggle('hover', i === idx));
    }
  });
  const end = (e, cancelled) => {
    if (!s || (e && e.pointerId !== s.id)) return;
    const { nav, pill, idx, left } = s;
    s = null;
    releasePage();
    nav.classList.remove('scrubbing');
    nav.dataset.pillX = String(left); // odsud pilulka dojede na vybraný tab
    pill.style.transition = '';
    const tabs = tabsOf(nav);
    tabs.forEach((t) => t.classList.remove('hover'));
    suppressClick();
    if (cancelled) { onSelect(null); return; }
    const t = tabs[idx];
    later(() => onSelect(t ? t.dataset.tab : null));
  };
  document.addEventListener('pointerup', (e) => end(e, false), true);
  document.addEventListener('pointercancel', (e) => end(e, true), true);
}
