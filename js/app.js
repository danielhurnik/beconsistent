import { EXERCISES, PLANS, NOT_IN_GYM, CARDIO_GOAL, DAY_ORDER, WARMUP, COOLDOWN, REST_DAY, SEASON_WEEKS, phaseFor, setsFor, repsFor, unitLabel } from './program.js';
import { TIPS, randomTip, HYPE, rankFor } from './tips.js';
import * as store from './store.js';
import * as spotify from './spotify.js';
import { slotIcs, bookingIcs, isTime, isDate, toMin, fromMin, beforeLabel } from './ics.js';
import { haptic, initHoldRepeat, initLongPress, initSwipe, initEdgeBack, initSheetDrag, initReorder, initTabScrub } from './gestures.js';

export const APP_VERSION = '2026.12.26-2';

const $app = document.getElementById('app');
const $nav = document.getElementById('nav');
const $overlay = document.getElementById('overlay');
const S = () => store.get();

// ---------- utils ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const noon = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
const addDays = (d, n) => { const x = noon(d); x.setDate(x.getDate() + n); return x; };
const mondayOf = (d) => addDays(d, -((d.getDay() + 6) % 7));
const daysBetween = (a, b) => Math.round((noon(b) - noon(a)) / 86400000);
const WD = ['Ne', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So'];
const WD_LONG = ['neděle', 'pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota'];
const MONTHS = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];
const fmtDate = (d) => `${WD[d.getDay()]} ${d.getDate()}. ${d.getMonth() + 1}.`;
const fmtLongDate = (d) => `${WD_LONG[d.getDay()]} ${d.getDate()}. ${MONTHS[d.getMonth()]}`;
const fmtNum = (n) => Math.round(n).toLocaleString('cs-CZ');
const fmtKg = (n) => (n == null ? '–' : (Math.round(n * 100) / 100).toLocaleString('cs-CZ', { maximumFractionDigits: 2 }));
const fmt1 = (n) => (Math.round(n * 10) / 10).toLocaleString('cs-CZ');
const fmtTime = (sec) => `${Math.floor(sec / 60)}:${pad(Math.max(0, Math.floor(sec % 60)))}`;
const parseNum = (v) => parseFloat(String(v).replace(',', '.'));
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const isTimeEx = (ex) => ex.unit === 'sec';
const hasKg = (ex) => ex.unit === 'kg' || ex.unit === 'db';
// zvolený plán; tréninky uložené před zavedením plánů nemají `plan` a patří k Dylanovu režimu
const planKey = () => (PLANS[S().settings.plan] ? S().settings.plan : 'gym');
const planOf = (rec) => (PLANS[rec?.plan] ? rec.plan : 'dylan');
const daysOf = (plan = planKey()) => PLANS[plan].days;
const dayName = (k, plan) => { const t = daysOf(plan)[k].title; return t.split(' – ')[1] || t; };
const warmupFor = (plan) => PLANS[plan].warmup || WARMUP;
const cooldownFor = (day) => (day.cardio ? [day.cardio.text, ...COOLDOWN.slice(1)] : COOLDOWN);
const cardioMinOf = (day) => day.cardio?.min ?? 10;
const videoUrl = (ex) => `https://www.youtube.com/results?search_query=${encodeURIComponent(ex.en + ' proper form')}`;

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 2600);
}

// ---------- theme ----------
const ACCENTS = [
  ['mono', 'Mono'],
  ['blue', 'Modrá'],
  ['mint', 'Mátová'],
  ['violet', 'Fialová'],
  ['rose', 'Růžová'],
];
function applyTheme() {
  const { theme = 'auto', accent = 'mono' } = S().settings;
  const root = document.documentElement;
  if (theme === 'auto') root.removeAttribute('data-theme'); else root.dataset.theme = theme;
  root.dataset.accent = accent;
  try { localStorage.setItem('bc_theme', JSON.stringify({ theme, accent })); } catch { /* */ }
  requestAnimationFrame(() => {
    const bg = getComputedStyle(document.body).backgroundColor;
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', bg));
  });
}

// ---------- program state ----------
function currentWeek(date = new Date()) {
  const sd = S().profile.startDate;
  if (!sd) return 1;
  return Math.max(1, Math.floor(daysBetween(parseISO(sd), mondayOf(date)) / 7) + 1);
}
const seasonOf = (week) => Math.floor((week - 1) / SEASON_WEEKS) + 1;

function nextDayKey() {
  // pořadí dní si drží každý plán zvlášť
  const last = S().sessions.filter((s) => planOf(s) === planKey()).pop();
  if (!last) return 'A';
  return DAY_ORDER[(DAY_ORDER.indexOf(last.dayKey) + 1) % DAY_ORDER.length];
}

// kardio v týdnu: chůze ve volné dny + kardio odškrtnuté po tréninku
function cardioInWeek(mon) {
  const from = iso(mon), to = iso(addDays(mon, 7));
  const inWeek = (x) => x.date >= from && x.date < to;
  return (S().cardio || []).filter(inWeek).reduce((a, c) => a + (c.min || 0), 0)
    + S().sessions.filter(inWeek).reduce((a, s) => a + (s.cardioMin || 0), 0);
}

function totalXp() { return S().sessions.reduce((a, s) => a + (s.xp || 0), 0) + (S().cardio || []).length * 30; }

function sessionsInWeek(monday) {
  const m = iso(monday);
  return S().sessions.filter((s) => iso(mondayOf(parseISO(s.date))) === m);
}

function weekStreak() {
  const counts = {};
  S().sessions.forEach((s) => { const k = iso(mondayOf(parseISO(s.date))); counts[k] = (counts[k] || 0) + 1; });
  let m = mondayOf(new Date());
  if ((counts[iso(m)] || 0) < 3) m = addDays(m, -7); // aktuální týden ještě běží
  let n = 0;
  while ((counts[iso(m)] || 0) >= 3) { n++; m = addDays(m, -7); }
  return n;
}

// ---------- vybavení posilovny: jen váhy, které v gymu opravdu jsou ----------
const eqOf = (ex) => ex.eq || (ex.unit === 'db' ? 'db' : 'machine');
const r2 = (x) => Math.round(x * 100) / 100;
function eqCfg() {
  const s = S().settings;
  const n = (v, d) => { const x = parseNum(v); return Number.isFinite(x) && x > 0 ? x : d; };
  return { dbLight: n(s.eqDbLight, 1), dbHeavy: n(s.eqDbHeavy, 2), dbMax: n(s.eqDbMax, 40), bar: n(s.eqBar, 20), ez: n(s.eqEz, 10), plate: n(s.eqPlate, 1.25), machine: n(s.eqMachine, 2.5) };
}
let dbCache = { key: '', list: [] };
function dbList() {
  const c = eqCfg();
  const key = `${c.dbLight}|${c.dbHeavy}|${c.dbMax}`;
  if (dbCache.key !== key) {
    const out = [];
    for (let v = c.dbLight; v <= Math.min(10, c.dbMax) + 1e-9; v += c.dbLight) out.push(r2(v));
    for (let v = (out[out.length - 1] || 0) + c.dbHeavy; v <= c.dbMax + 1e-9; v += c.dbHeavy) out.push(r2(v));
    dbCache = { key, list: out.length ? out : [c.dbLight] };
  }
  return dbCache.list;
}
function kgGrid(ex) {
  const c = eqCfg();
  const eq = eqOf(ex);
  return eq === 'bar' || eq === 'ez' ? { base: c[eq], step: c.plate * 2 } : { base: 0, step: c.machine };
}
// nejbližší váha, která v gymu je (při shodě ta lehčí)
function snapKg(ex, kg) {
  if (kg == null || !hasKg(ex)) return kg;
  if (eqOf(ex) === 'db') {
    const L = dbList();
    let best = L[0];
    for (const v of L) if (Math.abs(v - kg) < Math.abs(best - kg) - 1e-9) best = v;
    return best;
  }
  const { base, step } = kgGrid(ex);
  return Math.max(base || step, r2(base + Math.round((kg - base) / step - 1e-9) * step));
}
// o jednu dostupnou váhu výš / níž
function kgStep(ex, kg, dir) {
  kg = kg || 0;
  if (eqOf(ex) === 'db') {
    const L = dbList();
    if (dir > 0) return L.find((v) => v > kg + 1e-9) ?? Math.max(kg, L[L.length - 1]);
    for (let i = L.length - 1; i >= 0; i--) if (L[i] < kg - 1e-9) return L[i];
    return L[0];
  }
  const { base, step } = kgGrid(ex);
  const k = (kg - base) / step;
  const nk = dir > 0 ? Math.floor(k + 1e-9) + 1 : Math.ceil(k - 1e-9) - 1;
  return Math.max(base || step, r2(base + nk * step));
}
// Stejně náročná série s jinou vahou (odhad přes 1RM, Epley): lehčí → víc opakování.
function equivReps(kg0, r0, kg1) {
  if (!kg0 || !kg1 || Math.abs(kg0 - kg1) < 1e-9) return r0;
  const r = 30 * ((kg0 * (1 + r0 / 30)) / kg1 - 1);
  return Math.max(1, Math.min(30, Math.round(r)));
}
const planRepsOf = (E) => E.planReps ?? E.targetReps?.[0] ?? E.sets[0]?.reps;
// Startovní váhy bývají pod tvými možnostmi, tak ať o kousek těžší váha nespadne na 3 opakování:
// drž to mezi (spodek rozsahu − 2) a (vršek rozsahu + 10).
function adjReps(E, kg) {
  const r0 = planRepsOf(E);
  if (!E.targetKg) return r0;
  const [lo, hi] = E.targetReps || [r0, r0];
  return Math.max(Math.max(1, lo - 2), Math.min(Math.min(30, hi + 10), equivReps(E.targetKg, r0, kg)));
}

// ---------- náhrady cviků ----------
// cvik z plánu → co se opravdu cvičí (když jsi ho natrvalo vyměnil)
// (náhrady si pamatuje každý plán zvlášť, protože jsou pro jiný gym)
const swapsKey = (plan = planKey()) => (plan === 'gym' ? 'swapsGym' : 'swaps');
function rememberSwap(st, plan, orig, id) {
  const m = st[swapsKey(plan)] ||= {};
  if (id === orig) delete m[orig]; else m[orig] = id;
}
const planId = (id) => { const s = S()[swapsKey()]?.[id]; return s && EXERCISES[s] ? s : id; };
const swapOptions = (orig, plan = planKey()) => [orig, ...(EXERCISES[orig]?.alts || [])].filter((id) => EXERCISES[id] && !(plan === 'gym' && NOT_IN_GYM.has(id)));

function targetFor(id, phase) {
  const ex = EXERCISES[id];
  const w = S().weights[id] || {};
  let raw = w.kg ?? ex.startKg;
  if (raw != null && phase.deload) raw *= 0.85;
  const [min, max] = repsFor(ex, phase);
  let reps = Math.min(max, Math.max(min, w.reps ?? min));
  if (raw == null || !hasKg(ex)) return { kg: raw, reps };
  const kg = snapKg(ex, raw);
  // v gymu není přesně tahle váha → opakování dorovnej (v rámci rozsahu)
  if (!phase.deload && Math.abs(kg - raw) > 1e-9) reps = Math.min(max, Math.max(min, equivReps(raw, reps, kg)));
  return { kg, reps };
}

// ---------- termíny a rezervace ----------
const numSetting = (v, d, lo, hi) => { const x = Math.round(parseNum(v)); return Number.isFinite(x) ? Math.max(lo, Math.min(hi, x)) : d; };
const slotLen = () => { const st = S().settings; const l = toMin(st.slotEnd) - toMin(st.slotStart); return isTime(st.slotStart) && isTime(st.slotEnd) && l > 0 ? l : 90; };
// čas termínu: vlastní z rezervace (když sis vzal jiný čas), jinak obvyklý z Nastavení ('' = nevyplněný)
function slotTimes(ds) {
  const st = S().settings;
  const b = S().bookings[ds];
  const usual = isTime(st.slotStart) ? st.slotStart : '';
  const start = isTime(b?.start) ? b.start : usual;
  const end = isTime(b?.end) ? b.end
    : !start ? ''
      : !isTime(b?.start) && isTime(st.slotEnd) ? st.slotEnd : fromMin(toMin(start) + slotLen());
  return { start, end, custom: !!usual && start !== usual };
}
const slotLabel = (ds) => { const t = slotTimes(ds); return t.start ? `${t.start}–${t.end}` : ''; };

// Po / St / Pá + jakýkoli jiný den, na který máš rezervaci
function nextSlots(n = 3) {
  const out = [];
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  for (let i = 0; out.length < n && i < 60; i++) {
    const d = addDays(now, i);
    if (![1, 3, 5].includes(d.getDay()) && !booking(d)?.booked) continue;
    if (i === 0 && nowMin >= (toMin(slotTimes(iso(d)).end) ?? 1440)) continue;
    out.push(d);
  }
  return out;
}

const booking = (d) => S().bookings[iso(d)] || null;

function estMinutes(dayKey, phase) {
  const day = daysOf()[dayKey];
  const sec = day.items.reduce((a, it) => { // první cvik supersérie je bez pauzy
    const ex = EXERCISES[planId(it.id)];
    const n = setsFor(it, phase);
    return a + n * (45 * (ex.perSide ? 2 : 1) + (it.ss ? 0 : ex.rest)) + 60;
  }, 0);
  return Math.round((sec / 60 + PLANS[planKey()].overhead + cardioMinOf(day)) / 5) * 5; // + rozcvička, protažení a kardio
}

// ---------- audio / vibrate / wake lock ----------
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) { try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch { /* */ } }
  if (audioCtx?.state === 'suspended') audioCtx.resume();
}
function beep(times = 3) {
  if (S().settings.sound && audioCtx) {
    for (let i = 0; i < times; i++) {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.frequency.value = i === times - 1 ? 1320 : 880;
      o.connect(g); g.connect(audioCtx.destination);
      const t = audioCtx.currentTime + i * 0.28;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.4, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.start(t); o.stop(t + 0.22);
    }
  }
  navigator.vibrate?.([250, 120, 250, 120, 400]);
}
let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && !wakeLock && 'wakeLock' in navigator && document.visibilityState === 'visible') {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch { /* */ }
}

// ---------- icons ----------
const ICON = {
  today: '<path d="M4 11.5 12 5l8 6.5"/><path d="M6 10v9.5h12V10"/>',
  plan: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
  chart: '<path d="M5 20v-6M12 20V5M19 20v-10"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  gear: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  chev: '<path d="m9 18 6-6-6-6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  list: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  ext: '<path d="M7 17 17 7M8 7h9v9"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8M21 3v5h-5"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
  walk: '<circle cx="13" cy="4" r="2"/><path d="m9 21 2-6 3 3v5M7 12l2.5-4.5L14 8l2 4 3 1M11 15l-1-5"/>',
  play: '<path d="M7 5v14l12-7z"/>',
  flame: '<path d="M12 22c4 0 7-2.7 7-7 0-4-3-6.5-4-10-2 1.5-3 4-3 6-1-1-2-2-2.5-4C7 9 5 11.5 5 15c0 4.3 3 7 7 7z"/>',
  bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  grip: '<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>',
  dup: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10 5-3v10l-5-3"/>',
  swap: '<path d="M7 4 3 8l4 4"/><path d="M3 8h13"/><path d="m17 20 4-4-4-4"/><path d="M21 16H8"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
};
const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

// ---------- routing ----------
function route() { return (location.hash.replace(/^#\/?/, '') || 'home').split('/'); }
function go(path) { location.hash = '#/' + path; }

const TABS = [
  ['home', 'Dnes', 'today'],
  ['plan', 'Plán', 'plan'],
  ['progress', 'Pokrok', 'chart'],
];

let previewDay = null; // výběr dne na Dnes
let sheetOpen = false; // false | 'list' (seznam cviků) | 'tech' (technika) | 'swap' (náhrada) | 'equip' (váhy v gymu)
let swapRemember = true; // „Pamatovat si to" ve výběru náhrady
let planOpen = null; // který cvik v Plánu nechat rozbalený po překreslení
let volMetric = 'kg'; // graf na Pokroku: 'kg' (objem) | 'sets' (série)
let volWeek = null; // vybraný týden v grafu (rozpis výpočtu)

function renderNav(cur) {
  const show = TABS.some(([k]) => k === cur);
  $nav.hidden = !show;
  document.body.classList.toggle('no-tabs', !show);
  if (!show) return;
  // lišta se postaví jen jednou – při překreslení stránky se jen přepne aktivní tab,
  // takže bublina neopakuje animaci, když se nic nezměnilo
  if (!$nav.querySelector('.nav-pill')) {
    $nav.innerHTML = '<span class="nav-pill" aria-hidden="true"></span>' + TABS.map(([k, label, ic]) =>
      `<a href="#/${k}" data-tab="${k}" draggable="false">${icon(ic)}<span>${label}</span></a>`).join('');
  }
  $nav.querySelectorAll('a[data-tab]').forEach((a) => {
    const on = a.dataset.tab === cur;
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  placeNavPill(cur);
}

// bublina se hýbe jen při skutečné změně tabu (nebo po tažení prstem)
let navPillX = null;
function placeNavPill(cur) {
  const pill = $nav.querySelector('.nav-pill');
  const tab = $nav.querySelector(`a[data-tab="${cur}"]`);
  if (!pill || !tab) return;
  const x = tab.offsetLeft;
  const dragged = $nav.dataset.pillX != null ? parseFloat($nav.dataset.pillX) : null;
  delete $nav.dataset.pillX;
  if (navPillX == null) {
    // první umístění: bez animace
    pill.style.transition = 'none';
    pill.style.transform = `translateX(${x}px)`;
    pill.getBoundingClientRect();
    pill.style.transition = '';
  } else if (dragged != null && Math.abs(dragged - x) > 0.5) {
    // po tažení dojede z místa prstu (bublina už tam vizuálně je)
    pill.style.transform = `translateX(${x}px)`;
  } else if (Math.abs(navPillX - x) > 0.5) {
    pill.style.transform = `translateX(${x}px)`; // změna tabu ťuknutím → plynulý přesun
  } else if (dragged != null) {
    pill.style.transform = `translateX(${x}px)`; // tažení skončilo na stejném tabu → návrat
  }
  navPillX = x;
}

const SUPABASE_SQL = `create table gym_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);
alter table gym_state enable row level security;
create policy "own row" on gym_state for all
  to anon using (true) with check (true);`;

const scrollTop = () => { $app.scrollTo(0, 0); };

// Swipe mezi taby musí fungovat kdekoli pod taby, ne jen tam, kde je obsah:
// oblast se natáhne až dolů (ale ne víc, aby stránka zbytečně nescrollovala).
function fillSwipeAreas() {
  $app.querySelectorAll('.swipe-area').forEach((el) => {
    el.style.minHeight = '';
    const pb = parseFloat(getComputedStyle($app).paddingBottom) || 0;
    const top = el.getBoundingClientRect().top - $app.getBoundingClientRect().top + $app.scrollTop;
    const h = Math.floor($app.clientHeight - top - pb);
    if (h > 0) el.style.minHeight = h + 'px';
  });
}
window.addEventListener('resize', () => requestAnimationFrame(fillSwipeAreas));
let lastView = null;

function render() {
  let [view, arg] = route();
  if (view === 'music') { go('progress/music'); return; }
  if (view === 'workout' && !S().active) { go('home'); return; }
  renderNav(view);
  const fn = VIEWS[view] || VIEWS.home;
  const key = view + '/' + (arg || '');
  $app.innerHTML = fn(arg);
  if (key !== lastView) { scrollTop(); lastView = key; }
  fillSwipeAreas();
  $overlay.innerHTML = view === 'workout' ? workoutOverlays() : '';
  keepAwake(view === 'workout');
  if (view === 'workout') { startTicker(); startNowPlaying(); } else { stopTicker(); stopNowPlaying(); sheetOpen = false; }
  if (view === 'progress' && arg === 'music') loadMusicExtras();
  if (view === 'summary') loadSummaryTracks(arg);
}

function header(title, sub = '', right = settingsBtn()) {
  return `<header class="hdr">
    <div>${sub ? `<p class="hdr-sub">${sub}</p>` : ''}<h1>${title}</h1></div>
    ${right}
  </header>`;
}
const settingsBtn = () => `<a class="icon-btn" href="#/settings" aria-label="Nastavení">${icon('gear')}</a>`;

// ---------- views ----------
const VIEWS = {};

VIEWS.home = () => {
  const st = S();
  const today = new Date();
  const week = currentWeek();
  const phase = phaseFor(week);
  const started = !!st.profile.startDate;
  const dk = previewDay || nextDayKey();
  const day = daysOf()[dk];
  const a = st.active;

  let hero;
  if (a) {
    const done = a.exercises.filter((e) => e.skipped || e.sets.every((s) => s.done)).length;
    hero = `<section class="hero">
      <div class="row between"><span class="chip live"><i></i>Probíhá</span><span class="muted small">${fmtTime((Date.now() - a.startedAt) / 1000)}</span></div>
      <h2 class="hero-title">Den ${a.dayKey}</h2>
      <p class="hero-sub">${esc(dayName(a.dayKey, planOf(a)))}</p>
      <div class="meter"><i style="width:${(done / a.exercises.length) * 100}%"></i></div>
      <p class="muted small">${done} z ${a.exercises.length} cviků hotovo</p>
      <button class="btn primary block" data-action="resume">Pokračovat v tréninku</button>
    </section>`;
  } else {
    const items = day.items;
    hero = `<section class="hero" data-swipe="day">
      <div class="row between">
        <span class="chip">${started ? `Týden ${phase.w} · ${esc(phase.name)}` : 'Sezóna 1 · začni dnes'}</span>
        <div class="seg sm" role="tablist">${DAY_ORDER.map((k) => `<button role="tab" class="${k === dk ? 'on' : ''}" data-action="preview" data-day="${k}">${k}</button>`).join('')}</div>
      </div>
      <h2 class="hero-title">Den ${dk}</h2>
      <p class="hero-sub">${esc(dayName(dk))} <span class="muted">· ${items.length} cviků · ~${estMinutes(dk, phase)} min${dk === nextDayKey() ? '' : ' · mimo pořadí'}</span></p>
      <button class="btn primary block lg" data-action="start" data-day="${dk}">${icon('play')} Začít trénink</button>
      <details class="hero-more">
        <summary class="row between"><span>Co tě čeká</span>${icon('down', 'chev')}</summary>
        <ol class="hero-list">
          ${items.map((it) => { const ex = EXERCISES[planId(it.id)]; return `<li><span>${esc(ex.name)}</span><span class="muted">${setsFor(it, phase)}×${repsLabel(ex, repsFor(ex, phase))}</span></li>`; }).join('')}
        </ol>
      </details>
    </section>`;
  }

  // týdenní pás Po–Ne
  const mon = mondayOf(today);
  const strip = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(mon, i);
    const ds = iso(d);
    const trained = st.sessions.some((s) => s.date === ds);
    const walked = (st.cardio || []).some((c) => c.date === ds);
    const planned = [1, 3, 5].includes(d.getDay());
    const isToday = ds === iso(today);
    return `<div class="day ${isToday ? 'today' : ''} ${trained ? 'done' : planned ? 'planned' : ''}">
      <small>${WD[d.getDay()]}</small>
      <span>${trained ? icon('check') : d.getDate()}</span>
      <i class="${walked ? 'on' : ''}"></i>
    </div>`;
  }).join('');
  const rank = rankFor(totalXp());
  const streak = weekStreak();

  // termín
  const slot = nextSlots(1)[0];
  const b = booking(slot);

  // volný den
  const restDay = ![1, 3, 5].includes(today.getDay());
  const walkedToday = (st.cardio || []).some((c) => c.date === iso(today));

  const cardioMin = cardioInWeek(mon);

  const tipIdx = Math.floor(Date.now() / 3.6e6) % TIPS.length;

  return `
  <header class="hdr mini">
    <div><p class="hdr-sub">${esc(fmtLongDate(today))}</p>${st.profile.name ? `<b>Ahoj, ${esc(st.profile.name)}</b>` : ''}</div>
    ${settingsBtn()}
  </header>
  ${hero}

  <section class="card">
    <div class="row between rank-line">
      <span><b>${esc(rank.name)}</b> <span class="muted small">${fmtNum(totalXp())} XP</span></span>
      <span class="muted small">${streak ? `${icon('flame', 'sm')} ${streak} ${streak === 1 ? 'týden' : streak < 5 ? 'týdny' : 'týdnů'} 3/3` : `${sessionsInWeek(mon).length}/3 tento týden`}</span>
    </div>
    <div class="meter thin"><i style="width:${Math.round(rank.pct * 100)}%"></i></div>
    <div class="strip">${strip}</div>
  </section>

  <div class="group">
    ${restDay ? `<div class="item row gap">
      <span class="tile-ic sm ${walkedToday ? 'good' : ''}">${icon('walk')}</span>
      <div class="grow"><b>${walkedToday ? 'Chůze splněna' : 'Volný den · chůze'}</b><small>${walkedToday ? '+30 XP' : '30–45 min svižně'}</small></div>
      <button class="check ${walkedToday ? 'on' : ''}" ${walkedToday ? 'disabled' : 'data-action="cardio"'} aria-label="Odchozeno">${icon('check')}</button>
    </div>` : ''}
    <div class="item row gap">
      <span class="tile-ic sm ${cardioMin >= CARDIO_GOAL ? 'good' : ''}">${icon('flame')}</span>
      <div class="grow"><b>Kardio ${cardioMin} / ${CARDIO_GOAL} min</b><small>${cardioMin >= CARDIO_GOAL ? 'Týdenní cíl splněn' : 'tento týden · po tréninku a chůze ve volné dny'}</small></div>
    </div>
    <div class="item row gap">
      <span class="tile-ic sm">${icon('cal')}</span>
      <button class="grow plain" data-action="book-open" data-date="${iso(slot)}"><b>${esc([fmtDate(slot), slotLabel(iso(slot))].filter(Boolean).join(' · '))}</b><small>${b?.code ? `Kód <b class="mono">${esc(b.code)}</b>` : b?.booked ? 'Rezervováno · GYM28' : 'GYM28 · nezarezervováno'}</small></button>
      ${b?.booked ? '' : `<a class="icon-btn sm" href="${esc(st.settings.gymUrl)}" target="_blank" rel="noopener" data-action="copy-slot" data-date="${iso(slot)}" aria-label="Rezervovat na GYM28">${icon('ext')}</a>`}
      <button class="check ${b?.booked ? 'on' : ''}" data-action="toggle-book" data-date="${iso(slot)}" aria-label="${b?.booked ? 'Zrušit označení' : 'Mám zarezervováno'}">${icon('check')}</button>
    </div>
  </div>

  <section class="quote">
    <p id="tiptext">${esc(TIPS[tipIdx])}</p>
    <button class="link" data-action="tip">Další myšlenka</button>
  </section>`;
};

function repsLabel(ex, range = ex.reps) {
  return `${range[0]}–${range[1]}${isTimeEx(ex) ? ' s' : ''}${ex.perSide ? '/str.' : ''}`;
}

VIEWS.plan = (arg) => {
  const st = S();
  const week = currentWeek();
  const phase = phaseFor(week);
  const tab = DAY_ORDER.includes(arg) ? arg : arg === 'book' ? 'book' : nextDayKey();
  const segs = [...DAY_ORDER.map((k) => [k, `Den ${k}`]), ['book', 'Termíny']];

  let body;
  if (tab === 'book') {
    const slots = nextSlots(9);
    const usual = slotLabel('');
    body = `
    <section class="card">
      <h3>Po · St · Pá${usual ? ` · obvykle ${esc(usual)}` : ''}</h3>
      <p class="muted small">${usual ? '' : 'Obvyklý čas si nastav v Nastavení → GYM28. '}Odškrtni termín, až ho zarezervuješ. Když dostaneš jiný čas, nastav ho tam a přidej si připomínky do kalendáře. Kód ke dveřím přijde e-mailem.</p>
      <div class="btn-col">
        <a class="btn primary" href="${esc(st.settings.gymUrl)}" target="_blank" rel="noopener">Rezervovat na GYM28 ${icon('ext', 'sm')}</a>
        <button class="btn" data-action="ics">${icon('cal', 'sm')} Připomínat mi rezervaci</button>
      </div>
      <p class="muted xs">Lidi rezervují dopředu. Do kalendáře se přidá opakovaná připomínka ${numSetting(st.settings.bookAhead, 2, 1, 6)} ${numSetting(st.settings.bookAhead, 2, 1, 6) === 1 ? 'den' : 'dny'} před každým tréninkem v ${esc(st.settings.bookRemindAt || '20:00')} (změníš v Nastavení).</p>
    </section>
    <div class="group">
      ${slots.map((d) => {
        const b = booking(d);
        const t = slotTimes(iso(d));
        return `<div class="item slot" data-long="slot" data-date="${iso(d)}">
          <div class="row between">
            <button class="plain" data-action="book-open" data-date="${iso(d)}"><b>${fmtDate(d)}</b> <span class="${t.custom ? '' : 'muted'}">${esc(slotLabel(iso(d)))}</span></button>
            <div class="row gap">
              <button class="icon-btn sm ghost" data-action="copy-slot" data-date="${iso(d)}" aria-label="Kopírovat termín">${icon('copy')}</button>
              <button class="check ${b?.booked ? 'on' : ''}" data-action="toggle-book" data-date="${iso(d)}" aria-label="Zarezervováno">${icon('check')}</button>
            </div>
          </div>
          ${b?.booked ? `<input class="inp" placeholder="Kód ke dveřím" value="${esc(b.code || '')}" data-field="code" data-date="${iso(d)}" autocomplete="off">` : ''}
        </div>`;
      }).join('')}
    </div>
    <form class="extra-slot" data-form="extra-slot">
      <span class="small muted">Rezervace na jiný den?</span>
      <input class="inp" type="date" name="date" min="${iso(new Date())}" required>
      <button class="btn sm">Přidat</button>
    </form>`;
  } else {
    const day = daysOf()[tab];
    body = `
    <p class="foot">Plán: <b>${esc(PLANS[planKey()].name)}</b> · <a class="link small" href="#/settings">změnit</a></p>
    <details class="card slim">
      <summary class="row between"><b>Týden ${phase.w} · ${esc(phase.name)}</b><span class="muted small">Sezóna ${seasonOf(week)} ${icon('down', 'chev')}</span></summary>
      <div class="season">${Array.from({ length: SEASON_WEEKS }, (_, i) => `<i class="${i + 1 < phase.w && st.profile.startDate ? 'past' : ''} ${i + 1 === phase.w ? 'cur' : ''} ${phaseFor(i + 1).adv ? 'adv' : ''}"></i>`).join('')}</div>
      <p class="muted small">${esc(phase.desc)}</p>
    </details>

    <h2 class="sec">${esc(dayName(tab))} <span class="muted">${WD_LONG[day.weekday]}</span></h2>
    <div class="group">
      ${day.items.map((it, i) => {
        const id = planId(it.id);
        const ex = EXERCISES[id];
        const t = targetFor(id, phase);
        const ss = it.ss || day.items[i - 1]?.ss;
        const open = planOpen === `${tab}/${i}`;
        return `<details class="item ex" ${open ? 'open' : ''}>
          <summary>
            <span class="num">${i + 1}</span>
            <span class="grow"><b>${esc(ex.name)}</b><small>${ss ? '<em class="ss">SS</em> ' : ''}${id !== it.id ? '<em class="ss sub">náhrada</em> ' : ''}${setsFor(it, phase)} × ${repsLabel(ex, repsFor(ex, phase))}${t.kg != null ? ` · ${fmtKg(t.kg)} ${unitLabel(ex)}` : ''}</small></span>
            ${icon('down', 'chev')}
          </summary>
          ${howTo(ex, { mode: 'plan', orig: it.id, phase, key: `${tab}/${i}` })}
        </details>`;
      }).join('')}
    </div>

    <details class="group">
      <summary class="item between">Rozcvička, závěr a volné dny ${icon('down', 'chev')}</summary>
      <div class="item"><small class="muted">Rozcvička</small><ul class="bullets">${warmupFor(planKey()).map((w) => `<li>${esc(w)}</li>`).join('')}</ul></div>
      <div class="item"><small class="muted">Závěr</small><ul class="bullets">${cooldownFor(day).map((w) => `<li>${esc(w)}</li>`).join('')}</ul></div>
      <div class="item"><small class="muted">Út · Čt · So</small><p class="small">${esc(REST_DAY.desc)}</p></div>
    </details>

    <button class="btn primary block" data-action="start" data-day="${tab}">${icon('play')} Začít Den ${tab}</button>`;
  }

  return `
  ${header('Plán')}
  <div class="seg full" role="tablist">${segs.map(([k, l]) => `<a role="tab" href="#/plan/${k}" class="${tab === k ? 'on' : ''}">${l}</a>`).join('')}</div>
  <div class="swipe-area" data-swipe="plan" data-tab="${tab}">${body}</div>`;
};

// mode 'plan': náhrady se dají rovnou nastavit natrvalo · 'workout': tlačítko Vyměnit
function howTo(ex, { mode, orig, phase, key } = {}) {
  let alts = '';
  if (mode === 'plan') {
    const cur = planId(orig);
    const opts = swapOptions(orig);
    if (opts.length > 1) {
      alts = `<div class="alts">
        <p class="small">${cur !== orig ? `Náhrada za <b>${esc(EXERCISES[orig].name)}</b>` : '<b>Chybí vybavení?</b> <span class="muted">Vyber náhradu, appka si ji zapamatuje.</span>'}</p>
        <div class="alt-list">${opts.filter((id) => id !== cur).map((id) => altButton(id, phase, { action: 'plan-swap', orig, key, label: id === orig ? 'Vrátit' : 'Použít' })).join('')}</div>
      </div>`;
    }
  } else if (mode === 'workout') {
    alts = `<button class="btn block" data-action="swap">${icon('swap', 'sm')} Vyměnit za jiný cvik</button>`;
  }
  return `<div class="how">
    <p class="small"><a class="en-link" href="${videoUrl(ex)}" target="_blank" rel="noopener">${icon('play', 'sm')} ${esc(ex.en)}</a></p>
    <p class="muted small">${esc(ex.muscles)}</p>
    <p class="muted small">Potřebuješ: ${esc(ex.need)}</p>
    <ol>${ex.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ol>
    <div class="cues">${ex.cues.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
    <a class="link small" href="${videoUrl(ex)}" target="_blank" rel="noopener">${icon('video', 'sm')} Video ukázka</a>
    ${alts}
  </div>`;
}

function altButton(id, phase, { action, orig, key = '', label = '' }) {
  const x = EXERCISES[id];
  const t = phase ? targetFor(id, phase) : null;
  return `<button class="alt" data-action="${action}" data-id="${id}" data-orig="${orig}" data-key="${esc(key)}">
    <span class="grow"><b>${esc(x.name)}</b><small>${esc(x.en)} · ${esc(x.need)}</small>${t ? `<small>${repsLabel(x, repsFor(x, phase))}${t.kg != null ? ` · ${fmtKg(t.kg)} ${unitLabel(x)}` : ''}</small>` : ''}</span>
    ${label ? `<span class="pill">${label}</span>` : icon('chev', 'chev')}
  </button>`;
}

// ---------- workout ----------
function startWorkout(dayKey) {
  ensureAudio();
  if (S().active && !confirm('Rozpracovaný trénink bude zahozen. Pokračovat?')) return;
  store.update((st) => {
    if (!st.profile.startDate) st.profile.startDate = iso(mondayOf(new Date()));
  });
  const week = currentWeek();
  const phase = phaseFor(week);
  const plan = planKey();
  const day = daysOf(plan)[dayKey];
  store.update((st) => {
    st.active = {
      id: uid(),
      dayKey,
      plan,
      week,
      startedAt: Date.now(),
      step: 'warmup',
      warm: warmupFor(plan).map(() => false),
      cool: COOLDOWN.map(() => false),
      exIdx: 0,
      rest: null,
      tracks: [],
      exercises: day.items.map((it, idx) => {
        const id = planId(it.id);
        const ex = EXERCISES[id];
        const t = targetFor(id, phase);
        const n = setsFor(it, phase);
        return {
          id,
          orig: id !== it.id ? it.id : undefined,
          targetKg: t.kg,
          planReps: t.reps,
          targetReps: repsFor(ex, phase),
          ss: it.ss ? 'first' : day.items[idx - 1]?.ss ? 'second' : null,
          ssg: it.ss ? idx : day.items[idx - 1]?.ss ? idx - 1 : null,
          sets: Array.from({ length: n }, () => ({ kg: t.kg, reps: t.reps, done: false })),
          feel: null,
          skipped: false,
        };
      }),
    };
  }, { sync: false });
  previewDay = null;
  go('workout');
}

function activeEx() { const a = S().active; return a && a.exercises[a.exIdx]; }
const exDone = (e) => e.skipped || e.sets.every((s) => s.done);

VIEWS.workout = () => {
  const a = S().active;
  const phase = phaseFor(a.week);
  const total = a.exercises.length;
  const elapsed = Math.floor((Date.now() - a.startedAt) / 1000);

  const segs = a.exercises.map((e, i) => `<i class="${a.step === 'ex' && i === a.exIdx ? 'cur' : exDone(e) ? 'done' : ''}"></i>`).join('');
  const top = `
  <header class="wk-top">
    <button class="icon-btn" data-action="pause" aria-label="Zpět">${icon('back')}</button>
    <div class="wk-title"><b>Den ${a.dayKey} · ${esc(dayName(a.dayKey, planOf(a)))}</b><small><span id="elapsed">${fmtTime(elapsed)}</span><span id="np"></span></small></div>
    <button class="icon-btn" data-action="sheet" aria-label="Seznam cviků">${icon('list')}</button>
  </header>
  <div class="segbar">${segs}</div>`;

  let body = '';
  if (a.step === 'warmup') {
    body = `
    <section class="wk-ex">
      <p class="label">Krok 0 · Rozcvička</p>
      <h1 class="wk-name">Nahřej motor</h1>
      <p class="muted small">${PLANS[planOf(a)].warmupNote}</p>
    </section>
    ${checklist(warmupFor(planOf(a)), a.warm, 'warm')}
    <button class="link small" data-action="sheet">${icon('list', 'sm')} Dnes tě čeká ${a.exercises.length} cviků</button>`;
  } else if (a.step === 'cooldown') {
    body = `
    <section class="wk-ex">
      <p class="label">Poslední krok</p>
      <h1 class="wk-name">Vydýchej se</h1>
      <p class="muted small">Chůze do kopce spálí víc tuku než další série.</p>
    </section>
    ${checklist(cooldownFor(daysOf(planOf(a))[a.dayKey]), a.cool, 'cool')}`;
  } else {
    const e = activeEx();
    const ex = EXERCISES[e.id];
    const cur = e.sets.findIndex((s) => !s.done);
    const allDone = cur === -1;
    const firstTime = !S().weights[e.id];
    const hist = lastPerformance(e.id);
    const partner = e.ss ? a.exercises[a.exIdx + (e.ss === 'first' ? 1 : -1)] : null;
    const muscle = ex.muscles.replace(/\s*\(.*?\)/g, '').split(/[,–]/)[0].trim();
    const curSet = allDone ? null : e.sets[cur];
    const offPlan = hasKg(ex) && curSet && e.targetKg != null && Math.abs((curSet.kg || 0) - e.targetKg) > 1e-9;
    body = `
    <div class="wk-body" data-swipe="ex">
    <section class="wk-ex">
      <div class="row between gap">
        <p class="label">${a.exIdx + 1}/${total} · ${esc(muscle)}</p>
        <div class="row gap-s">
          ${allDone ? '' : `<button class="chip-btn" data-action="swap" aria-label="Vyměnit cvik">${icon('swap', 'sm')} Vyměnit</button>`}
          <button class="chip-btn ${firstTime ? 'hi' : ''}" data-action="tech">${icon('video', 'sm')} Technika</button>
        </div>
      </div>
      <h1 class="wk-name">${esc(ex.name)}</h1>
      <p class="wk-sub">${e.orig ? `<em class="ss sub">náhrada</em>` : ''}<a href="${videoUrl(ex)}" target="_blank" rel="noopener">${icon('play', 'sm')}${esc(ex.en)}</a><span>· ${esc(ex.need)}</span></p>
      <div class="chips">
        <span><b>${repsLabel(ex, e.targetReps)}</b> ${isTimeEx(ex) ? 'výdrž' : 'opak.'}</span>
        <span><b>${e.targetKg != null ? fmtKg(e.targetKg) : 'tělo'}</b> ${e.targetKg != null ? (ex.unit === 'db' ? 'kg/ruka' : 'kg') : ''}</span>
        <span><b>${fmtTime(ex.rest)}</b> pauza</span>
        <span>rezerva <b>${phase.rir}</b></span>
      </div>
      ${partner ? `<p class="note"><em class="ss">SS</em> Střídej s: <b>${esc(EXERCISES[partner.id].name)}</b></p>` : hist ? `<p class="note">Minule: <b>${esc(hist)}</b></p>` : ''}
    </section>

    <section class="sets">
      <div class="sets-head"><span>#</span>${hasKg(ex) ? `<span>${ex.unit === 'db' ? 'kg / ruka' : 'kg'}</span>` : ''}<span class="${hasKg(ex) ? '' : 'wide'}">${isTimeEx(ex) ? 'sekund' : ex.perSide ? 'opak. / strana' : 'opakování'}</span><span></span></div>
      ${e.sets.map((s, i) => setRow(ex, s, i, i === cur)).join('')}
      ${offPlan ? `<div class="adj">
        <span>V plánu ${fmtKg(e.targetKg)} kg × ${planRepsOf(e)}. S ${fmtKg(curSet.kg)} kg je stejně náročné <b>~${adjReps(e, curSet.kg)} opak.</b></span>
        <button class="link small" data-action="reset-kg">Zpět</button>
      </div>` : ''}
      ${allDone ? `
      <div class="feel">
        <div class="seg" aria-label="Jak to šlo?">${[['easy', 'Lehké'], ['ok', 'Akorát'], ['hard', 'Těžké']].map(([k, l]) => `<button class="${(e.feel || 'ok') === k ? 'on' : ''}" data-action="feel" data-v="${k}">${l}</button>`).join('')}</div>
      </div>` : `
      <div class="sets-tools">
        <button class="link small" data-action="add-set">+ série</button>
        ${e.sets.length > 1 && !e.sets[e.sets.length - 1].done ? '<button class="link small muted" data-action="rm-set">− série</button>' : ''}
        ${hasKg(ex) ? '<button class="link small muted" data-action="equip">Váhy v gymu</button>' : ''}
      </div>`}
    </section>
    </div>`;
  }
  return `<div class="wk">${top}${body}</div>`;
};

function checklist(items, state, act) {
  return `<div class="group">${items.map((w, i) => `<button class="item checkrow ${state[i] ? 'on' : ''}" data-action="${act}" data-i="${i}"><span class="check ${state[i] ? 'on' : ''}">${icon('check')}</span><span class="grow">${esc(w)}</span></button>`).join('')}</div>`;
}

function setRow(ex, s, i, isCur) {
  const step = (f, val, wide = false) => `<div class="step ${wide ? 'wide' : ''}">
    <button data-action="${f}" data-hold data-i="${i}" data-d="-1" aria-label="méně" ${s.done ? 'disabled' : ''}>−</button>
    <input class="num" data-field="set-${f}" data-i="${i}" value="${val}" inputmode="decimal" enterkeyhint="done" ${s.done ? 'readonly' : ''} aria-label="${f === 'kg' ? 'kilogramy' : 'opakování'}">
    <button data-action="${f}" data-hold data-i="${i}" data-d="1" aria-label="více" ${s.done ? 'disabled' : ''}>+</button>
  </div>`;
  const action = s.done ? 'undo-set' : isCur ? 'set-done' : '';
  return `<div class="set ${s.done ? 'done' : ''} ${isCur ? 'cur' : ''}" data-long="set" data-i="${i}">
    <span class="set-n">${i + 1}</span>
    ${hasKg(ex) ? step('kg', fmtKg(s.kg)) : ''}
    ${step('reps', s.reps, !hasKg(ex))}
    <button class="check ${s.done ? 'on' : ''}" ${action ? `data-action="${action}"` : 'disabled'} data-i="${i}" aria-label="${s.done ? 'Vrátit sérii' : 'Série hotová'}">${icon('check')}</button>
  </div>`;
}

function actionBar() {
  const a = S().active;
  if (!a) return '';
  let btn;
  if (a.step === 'warmup') btn = '<button class="btn primary block lg" data-action="warm-done">Začít první cvik</button>';
  else if (a.step === 'cooldown') btn = `<button class="btn primary block lg" data-action="finish">${icon('check')} Dokončit trénink</button>`;
  else {
    const e = activeEx();
    const cur = e.sets.findIndex((s) => !s.done);
    btn = cur === -1
      ? `<button class="btn primary block lg" data-action="next-ex">${a.exIdx + 1 < a.exercises.length ? 'Další cvik' : 'Na závěr'} ${icon('chev')}</button>`
      : `<button class="btn primary block lg" data-action="set-done">${icon('check')} Série ${cur + 1} z ${e.sets.length} hotová</button>`;
  }
  return `<div class="actionbar">${btn}</div>`;
}

function exerciseSheet() {
  const a = S().active;
  if (!sheetOpen || !a) return '';
  const head = (title) => `<div class="backdrop" data-action="sheet-close"></div>
    <div class="sheet" role="dialog" aria-label="${esc(title)}">
      <div class="grabber"></div>
      <div class="row between sheet-hd"><h3>${esc(title)}</h3><button class="icon-btn sm" data-action="sheet-close" aria-label="Zavřít">${icon('x')}</button></div>`;
  if (sheetOpen === 'tech' && a.step === 'ex') {
    const ex = EXERCISES[activeEx().id];
    return `${head(ex.name)}<div class="card">${howTo(ex, { mode: 'workout' })}</div></div>`;
  }
  if (sheetOpen === 'swap' && a.step === 'ex') {
    const e = activeEx();
    const orig = e.orig || e.id;
    const phase = phaseFor(a.week);
    const opts = swapOptions(orig, planOf(a)).filter((id) => id !== e.id);
    return `${head('Vyměnit cvik')}
      <p class="muted small sheet-p">Teď: <b>${esc(EXERCISES[e.id].name)}</b>. Chybí vybavení nebo je obsazeno? Ťukni na náhradu. Váhy a progrese se počítají pro každý cvik zvlášť.</p>
      <div class="alt-list">${opts.map((id) => altButton(id, phase, { action: 'swap-to', orig, label: id === orig ? 'Původní' : '' })).join('')}</div>
      <div class="group">
        <label class="item row between gap"><span class="grow"><b>Pamatovat si to</b><small>Příště bude v plánu rovnou náhrada</small></span><input type="checkbox" class="toggle" data-swap-remember ${swapRemember ? 'checked' : ''}></label>
      </div>
      ${e.sets.some((s) => s.done) ? '<p class="foot">Hotové série zůstanou zapsané u původního cviku.</p>' : ''}
    </div>`;
  }
  if (sheetOpen === 'equip' && a.step === 'ex') {
    const ex = EXERCISES[activeEx().id];
    return `${head('Váhy v gymu')}
      <p class="muted small sheet-p">Nastav, jaké váhy v gymu opravdu jsou. Appka pak nabízí jen ty a ± skáče po nich. Když zvolíš jinou váhu, než je v plánu, přepočítá opakování.</p>
      <div class="group">${equipRows([eqOf(ex)])}</div>
      <p class="foot">Všechno vybavení najdeš v Nastavení → Vybavení posilovny.</p>
    </div>`;
  }
  return `<div class="backdrop" data-action="sheet-close"></div>
  <div class="sheet" role="dialog" aria-label="Cviky">
    <div class="grabber"></div>
    <div class="row between sheet-hd"><h3>Dnešní cviky</h3><button class="icon-btn sm" data-action="sheet-close" aria-label="Zavřít">${icon('x')}</button></div>
    <p class="foot hint">Ťukni = přejít · táhni za ${icon('grip', 'sm')} = změnit pořadí</p>
    <div class="group" data-reorder-list="ex">
      ${a.exercises.map((e, i) => {
        const ex = EXERCISES[e.id];
        const done = e.sets.filter((s) => s.done).length;
        const cur = a.step === 'ex' && i === a.exIdx;
        return `<div class="item row gap ${cur ? 'cur' : ''}" data-reorder-item data-action="jump" data-i="${i}" role="button" tabindex="0">
          <span class="check ${exDone(e) && !e.skipped ? 'on' : ''}">${exDone(e) && !e.skipped ? icon('check') : i + 1}</span>
          <span class="grow"><b>${esc(ex.name)}</b><small>${e.ss ? '<em class="ss">SS</em> ' : ''}${e.skipped ? 'přeskočeno' : `${done}/${e.sets.length} sérií`}</small></span>
          <span class="handle" data-handle aria-label="Přetáhnout">${icon('grip')}</span>
        </div>`;
      }).join('')}
    </div>
    <div class="btn-col">
      ${a.step === 'ex' ? '<button class="btn" data-action="skip-ex">Přeskočit aktuální cvik</button>' : ''}
      <button class="btn" data-action="finish-now">Ukončit a uložit</button>
      <button class="btn ghost danger" data-action="discard">${icon('trash', 'sm')} Zahodit trénink</button>
    </div>
  </div>`;
}

function workoutOverlays() { return actionBar() + exerciseSheet() + restOverlay(); }

function lastPerformance(id) {
  for (let i = S().sessions.length - 1; i >= 0; i--) {
    const e = S().sessions[i].exercises.find((x) => x.id === id && x.sets.some((s) => s.done));
    if (e) {
      const ex = EXERCISES[id];
      const sets = e.sets.filter((s) => s.done);
      if (!hasKg(ex)) return sets.map((s) => s.reps).join('/') + (isTimeEx(ex) ? ' s' : '');
      return `${fmtKg(sets[0].kg)} kg × ${sets.map((s) => s.reps).join('/')}`;
    }
  }
  return '';
}

function restOverlay() {
  const r = S().active?.rest;
  if (!r) return '';
  return `<div class="rest" id="rest">
    <p class="rest-label">${esc(r.label)}</p>
    <div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" class="bg"/><circle cx="60" cy="60" r="54" class="fg" id="ringfg" pathLength="100"/></svg><b id="resttime">${fmtTime(Math.max(0, (r.until - Date.now()) / 1000))}</b></div>
    ${r.next ? `<div class="rest-next"><small>Další</small><b>${esc(r.next)}</b></div>` : ''}
    <div class="rest-ctl">
      <button class="btn round" data-action="rest-add" data-d="-15">−15</button>
      <button class="btn primary lg" data-action="rest-skip">Jdu na to</button>
      <button class="btn round" data-action="rest-add" data-d="15">+15</button>
    </div>
    <p class="rest-tip">${esc(randomTip(Math.floor(r.until / 1000)))}</p>
  </div>`;
}

let ticker = null;
function startTicker() { stopTicker(); ticker = setInterval(tick, 250); tick(); }
function stopTicker() { clearInterval(ticker); ticker = null; }
function tick() {
  const a = S().active;
  if (!a) return;
  const el = document.getElementById('elapsed');
  if (el) el.textContent = fmtTime((Date.now() - a.startedAt) / 1000);
  const r = a.rest;
  if (!r) return;
  const left = (r.until - Date.now()) / 1000;
  const t = document.getElementById('resttime');
  const ring = document.getElementById('ringfg');
  if (t) t.textContent = fmtTime(Math.max(0, Math.ceil(left)));
  if (ring) ring.style.strokeDashoffset = String(100 - Math.max(0, Math.min(100, (left / r.total) * 100)));
  if (left <= 0 && !r.beeped) {
    r.beeped = true;
    beep();
    document.getElementById('rest')?.classList.add('go');
    if (t) t.textContent = 'Jeď';
    setTimeout(() => {
      if (S().active?.rest?.until === r.until) { store.update((st) => { st.active.rest = null; }, { sync: false }); render(); }
    }, 2000);
  }
}

function startRest(sec, label, next) {
  store.update((st) => { st.active.rest = { until: Date.now() + sec * 1000, total: sec, label, next }; }, { sync: false });
}

function nextLabel() {
  const e = activeEx();
  if (!e) return '';
  const ex = EXERCISES[e.id];
  const cur = e.sets.findIndex((s) => !s.done);
  if (cur === -1) return '';
  const s = e.sets[cur];
  return `${ex.name} · série ${cur + 1}/${e.sets.length} · ${hasKg(ex) ? fmtKg(s.kg) + ' kg × ' : ''}${s.reps}${isTimeEx(ex) ? ' s' : ''}`;
}

function finishWorkout() {
  const a = S().active;
  const phase = phaseFor(a.week);
  const notes = [];
  let prs = 0;
  let sets = 0;

  // osobní rekordy (odhad 1RM) před tímto tréninkem
  const best = {};
  S().sessions.forEach((s) => s.exercises.forEach((e) => e.sets.forEach((x) => {
    if (!x.done || !EXERCISES[e.id]) return;
    const v = e1rm(EXERCISES[e.id], x);
    if (v > (best[e.id] || 0)) best[e.id] = v;
  })));

  const newWeights = {};
  a.exercises.forEach((e) => {
    const ex = EXERCISES[e.id];
    const done = e.sets.filter((s) => s.done);
    sets += done.length;
    if (!done.length) return;
    const topE = Math.max(...done.map((s) => e1rm(ex, s)));
    if (best[e.id] && topE > best[e.id] + 0.01) { prs++; notes.push(`Rekord: ${ex.name}`); }

    const prev = S().weights[e.id] || { fails: 0 };
    const [min, max] = e.targetReps || ex.reps;
    const reps = done.map((s) => s.reps);
    const allTop = done.length >= e.sets.length && reps.every((r) => r >= max);
    const anyBelow = reps.some((r) => r < min);
    const w = { ...prev };

    if (isTimeEx(ex)) {
      const target = prev.reps ?? min;
      if (reps.every((r) => r >= target) && target < max) {
        w.reps = Math.min(max, target + (ex.step || 5));
        notes.push(`${ex.name}: příště ${w.reps} s`);
      } else w.reps = target;
    } else if (ex.unit === 'bw') {
      w.reps = Math.min(max, Math.max(...reps));
      if (allTop) notes.push(`${ex.name}: maximum opakování – zpomal tempo nebo přidej zátěž`);
    } else if (phase.deload) {
      // v regeneraci se váhy neposouvají
    } else {
      const used = Math.max(...done.map((s) => s.kg || 0));
      const heavier = e.targetKg != null && used > e.targetKg + 1e-9;
      const easyEnough = e.feel === 'easy' && reps.every((r) => r >= Math.ceil((min + max) / 2));
      if ((allTop && e.feel !== 'hard') || easyEnough) {
        // další váha, která v gymu je (aspoň o jeden krok výš)
        const up = Math.max(snapKg(ex, used + ex.inc), kgStep(ex, used, 1));
        w.fails = 0;
        if (up > used + 1e-9) {
          w.kg = up;
          w.reps = min;
          notes.push(`${ex.name}: příště ${fmtKg(w.kg)} ${unitLabel(ex)}`);
        } else {
          w.kg = used;
          w.reps = max;
          notes.push(`${ex.name}: těžší váha v gymu není – zpomal tempo nebo přidej sérii`);
        }
      } else if (anyBelow && heavier) {
        // vzal sis těžší váhu, než byla v plánu – to není neúspěch, příště zpátky na plán
        w.kg = e.targetKg;
        w.reps = min;
        w.fails = prev.fails || 0;
      } else if (anyBelow) {
        w.fails = (prev.fails || 0) + 1;
        w.kg = used;
        if (w.fails >= 2) {
          w.kg = Math.min(snapKg(ex, used * 0.9), kgStep(ex, used, -1));
          w.fails = 0;
          w.reps = min;
          notes.push(`${ex.name}: ubráno na ${fmtKg(w.kg)} ${unitLabel(ex)} – reset a znovu nahoru`);
        }
      } else {
        w.kg = used;
        w.reps = Math.min(max, Math.min(...reps) + 1);
        w.fails = 0;
      }
    }
    newWeights[e.id] = w;
  });

  const weekCount = sessionsInWeek(mondayOf(new Date())).length + 1;
  const complete = a.exercises.every((e) => e.skipped || e.sets.every((s) => s.done));
  const xp = 100 + sets * 10 + prs * 25 + (complete ? 50 : 0) + (weekCount === 3 ? 100 : 0);
  if (weekCount === 3) notes.unshift('Týden splněn 3/3 · bonus +100 XP');

  const session = {
    id: a.id,
    dayKey: a.dayKey,
    plan: planOf(a),
    cardioMin: a.cool?.[0] ? cardioMinOf(daysOf(planOf(a))[a.dayKey]) : 0,
    week: a.week,
    date: iso(new Date(a.startedAt)),
    start: a.startedAt,
    end: Date.now(),
    exercises: a.exercises.map((e) => ({ id: e.id, orig: e.orig, feel: e.feel, sets: e.sets.map((s) => ({ kg: s.kg, reps: s.reps, done: s.done })) })),
    volume: 0,
    sets,
    prs,
    xp,
    notes,
    tracks: a.tracks || [],
  };
  session.volume = Math.round(sessionVolume(session));
  const rankBefore = rankFor(totalXp()).name;
  store.update((st) => {
    st.sessions.push(session);
    Object.assign(st.weights, newWeights);
    const b = st.bookings[session.date];
    if (b) b.used = true;
    st.active = null;
  });
  const rankAfter = rankFor(totalXp()).name;
  if (rankAfter !== rankBefore) {
    store.update((st) => { st.sessions[st.sessions.length - 1].notes.unshift(`Povýšení: ${rankAfter}`); });
  }
  sheetOpen = false;
  keepAwake(false);
  go('summary/' + session.id);
}

function e1rm(ex, s) {
  if (!hasKg(ex)) return s.reps;
  return (s.kg || 0) * (1 + s.reps / 30);
}

// Objem = váha × opakování ze všech hotových sérií. Jednoručky ×2 (dvě činky),
// cviky na každou stranu ×2 (obě nohy / ruce). Vlastní váha a výdrže se nepočítají.
const volMult = (ex) => (ex.unit === 'db' ? 2 : 1) * (ex.perSide ? 2 : 1);
const setVolume = (ex, s) => (hasKg(ex) ? (s.kg || 0) * s.reps * volMult(ex) : 0);
function sessionVolume(s) {
  if (!s.exercises?.length) return s.volume || 0;
  return s.exercises.reduce((a, e) => {
    const ex = EXERCISES[e.id];
    if (!ex) return a;
    return a + e.sets.filter((x) => x.done).reduce((b, x) => b + setVolume(ex, x), 0);
  }, 0);
}
const doneSets = (s) => s.exercises.reduce((a, e) => a + e.sets.filter((x) => x.done).length, 0);

VIEWS.summary = (id) => {
  const s = S().sessions.find((x) => x.id === id);
  if (!s) return VIEWS.home();
  const dur = Math.round((s.end - s.start) / 60000);
  return `
  <section class="done-hero">
    <span class="big-check">${icon('check')}</span>
    <p class="hdr-sub">Mise splněna</p>
    <h1>Den ${s.dayKey} · ${esc(dayName(s.dayKey, planOf(s)))}</h1>
  </section>
  <section class="tiles">
    <div><b>${dur}</b><small>minut</small></div>
    <div><b>${s.sets}</b><small>sérií</small></div>
    <div><b>${fmtNum(sessionVolume(s))}</b><small>kg celkem</small></div>
    <div><b>+${s.xp}</b><small>XP</small></div>
  </section>
  ${s.notes.length ? `<h2 class="sec">Hlášení</h2><div class="group">${s.notes.map((n) => `<div class="item row gap">${icon(n.startsWith('Rekord') ? 'trophy' : n.includes('příště') ? 'chev' : 'bolt', 'sm muted')}<span>${esc(n)}</span></div>`).join('')}</div>` : ''}
  <section class="quote"><p>${esc(randomTip())}</p></section>
  <div id="sumtracks">${tracksBlock(s)}</div>
  <a class="btn primary block lg" href="#/home">Hotovo</a>`;
};

function tracksBlock(s) {
  if (!s.tracks?.length) {
    return `<section class="card row-card"><span class="tile-ic">${icon('music')}</span><div class="grow"><small>Hudba z tréninku</small><b>${spotify.isConnected() ? 'Načítám ze Spotify…' : 'Spotify není připojené'}</b></div></section>`;
  }
  return `<h2 class="sec">Hrálo při tréninku <span class="muted">${s.tracks.length}</span></h2><div class="group">${trackList(s.tracks)}</div>`;
}

function trackList(tracks, counts) {
  return tracks.map((t) => `<a class="item track" href="${esc(t.url || '#')}" target="_blank" rel="noopener">
    ${t.image ? `<img src="${esc(t.image)}" alt="" loading="lazy" draggable="false">` : '<span class="noimg"></span>'}
    <span class="grow"><b>${esc(t.name)}</b><small>${esc(t.artists)}</small></span>
    ${counts ? `<span class="muted small">${counts[t.id]}×</span>` : ''}
  </a>`).join('');
}

async function loadSummaryTracks(id) {
  const st = S();
  const s = st.sessions.find((x) => x.id === id);
  const cid = st.settings.spotifyClientId;
  if (!s || !cid || !spotify.isConnected() || s.tracksFetched) return;
  try {
    const played = await spotify.playedBetween(cid, s.start, s.end);
    const seen = new Set(played.map((t) => t.id));
    const merged = [...played, ...(s.tracks || []).filter((t) => !seen.has(t.id))];
    store.update((st2) => {
      const x = st2.sessions.find((y) => y.id === id);
      x.tracks = merged;
      x.tracksFetched = true;
    });
    const el = document.getElementById('sumtracks');
    if (el) el.innerHTML = tracksBlock(S().sessions.find((x) => x.id === id));
  } catch (e) {
    const el = document.getElementById('sumtracks');
    if (el) el.insertAdjacentHTML('beforeend', `<p class="muted small">Spotify: ${esc(e.message)}</p>`);
  }
}

// now playing během tréninku
let npTimer = null;
function startNowPlaying() {
  stopNowPlaying();
  const cid = S().settings.spotifyClientId;
  if (!cid || !spotify.isConnected()) return;
  const poll = async () => {
    try {
      const t = await spotify.nowPlaying(cid);
      const el = document.getElementById('np');
      if (!t) { if (el) el.textContent = ''; return; }
      if (el) el.textContent = ` · ♪ ${t.name}`;
      const a = S().active;
      if (a && t.isPlaying && !a.tracks.some((x) => x.id === t.id)) {
        store.update((st) => { st.active.tracks.push({ ...t, playedAt: new Date().toISOString() }); }, { sync: false });
      }
    } catch { /* offline apod. */ }
  };
  poll();
  npTimer = setInterval(poll, 30000);
}
function stopNowPlaying() { clearInterval(npTimer); npTimer = null; }

// ---------- progress ----------
VIEWS.progress = (arg) => {
  const tab = ['history', 'music'].includes(arg) ? arg : 'overview';
  const segs = [['overview', 'Přehled'], ['history', 'Historie'], ['music', 'Hudba']];
  const body = tab === 'history' ? progressHistory() : tab === 'music' ? progressMusic() : progressOverview();
  return `
  ${header('Pokrok')}
  <div class="seg full" role="tablist">${segs.map(([k, l]) => `<a role="tab" href="#/progress/${k}" class="${tab === k ? 'on' : ''}">${l}</a>`).join('')}</div>
  <div class="swipe-area" data-swipe="progress" data-tab="${tab}">${body}</div>`;
};

function progressOverview() {
  const st = S();
  const ss = st.sessions;
  const totalMin = ss.reduce((a, s) => a + (s.end - s.start) / 60000, 0);
  const totalVol = ss.reduce((a, s) => a + sessionVolume(s), 0);
  const lastBody = st.bodyLog[st.bodyLog.length - 1];

  const mon = mondayOf(new Date());
  const weeks = Array.from({ length: 12 }, (_, i) => addDays(mon, -7 * (11 - i)));
  const sets = volMetric === 'sets';
  const vol = weeks.map((w) => {
    const ws = sessionsInWeek(w);
    return { label: `${w.getDate()}. ${w.getMonth() + 1}.`, week: iso(w), value: ws.reduce((a, s) => a + (sets ? doneSets(s) : sessionVolume(s)), 0), count: ws.length };
  });
  if (!vol.some((d) => d.week === volWeek)) volWeek = [...vol].reverse().find((d) => d.count)?.week || iso(mon);
  const startKg = st.profile.weight || null;
  const body = [...(startKg ? [{ date: st.profile.startDate || ss[0]?.date || iso(new Date()), kg: startKg }] : []), ...st.bodyLog];
  // cviky z plánu (s náhradami) + všechno, co jsi kdy cvičil
  const planned = Object.values(daysOf()).flatMap((d) => d.items.map((i) => planId(i.id)));
  const exIds = [...new Set([...planned, ...ss.flatMap((s) => s.exercises.map((e) => e.id))])].filter((id) => EXERCISES[id]);

  return `
  <section class="tiles">
    <div><b>${ss.length}</b><small>tréninků</small></div>
    <div><b>${weekStreak()}</b><small>týdnů 3/3</small></div>
    <div><b>${fmt1(totalMin / 60)}</b><small>hodin</small></div>
    <div><b>${totalVol >= 10000 ? fmt1(totalVol / 1000) + ' t' : fmtNum(totalVol)}</b><small>${totalVol >= 10000 ? 'zvednuto' : 'kg zvednuto'}</small></div>
  </section>

  <section class="card">
    <div class="row between"><b>${sets ? 'Série za týden' : 'Objem za týden'}</b><span class="muted small" id="cap-vol">${sets ? 'hotové série' : 'kg'} · ťukni na sloupec</span></div>
    <div class="seg full">${[['kg', 'Objem (kg)'], ['sets', 'Série']].map(([k, l]) => `<button class="${volMetric === k ? 'on' : ''}" data-action="vol-metric" data-v="${k}">${l}</button>`).join('')}</div>
    ${barChart(vol, 'cap-vol', sets ? 'sérií' : 'kg', volWeek)}
    <details class="vol-how">
      <summary class="row between"><span>${icon('info', 'sm')} Jak se to počítá?</span>${icon('down', 'chev')}</summary>
      <div id="vol-break">${volBreakdown(volWeek)}</div>
    </details>
  </section>

  <section class="card">
    <div class="row between"><b>Tělesná váha</b><span class="muted small" id="cap-body">${[lastBody && `${fmtKg(lastBody.kg)} kg`, startKg && `start ${fmtKg(startKg)}${lastBody ? '' : ' kg'}`].filter(Boolean).join(' · ')}</span></div>
    ${body.length > 1 ? lineChart(body.map((b) => ({ label: fmtDate(parseISO(b.date)), value: b.kg })), 'cap-body', ' kg') : '<p class="muted small">Zapisuj jednou týdně ráno nalačno – uvidíš trend, ne denní výkyvy.</p>'}
    <form class="form-row" data-form="body">
      <input class="inp" name="kg" inputmode="decimal" placeholder="Váha kg" required>
      <input class="inp" name="waist" inputmode="decimal" placeholder="Pas cm">
      <button class="btn">Zapsat</button>
    </form>
  </section>

  <h2 class="sec">Pracovní váhy</h2>
  <div class="group">
    ${exIds.map((id) => {
      const ex = EXERCISES[id];
      const hist = ss.flatMap((s) => {
        const e = s.exercises.find((x) => x.id === id);
        const d = e ? e.sets.filter((x) => x.done) : [];
        if (!d.length) return [];
        return [hasKg(ex) ? Math.max(...d.map((x) => x.kg || 0)) : Math.max(...d.map((x) => x.reps))];
      });
      const cur = st.weights[id];
      const curVal = hasKg(ex) ? `${fmtKg(cur?.kg ?? ex.startKg)} ${unitLabel(ex)}` : `${cur?.reps ?? ex.reps[0]} ${isTimeEx(ex) ? 's' : 'opak.'}`;
      const delta = hist.length > 1 ? hist[hist.length - 1] - hist[0] : 0;
      return `<div class="item row gap">
        <span class="grow"><b>${esc(ex.name)}</b><small>${curVal}${delta > 0 ? ` · <span class="up">+${fmtKg(delta)}</span>` : ''}</small></span>
        ${hist.length > 1 ? spark(hist) : ''}
      </div>`;
    }).join('')}
  </div>`;
}

function progressHistory() {
  const ss = S().sessions;
  if (!ss.length) return `<section class="empty">
    <span class="tile-ic">${icon('chart')}</span>
    <p>Zatím žádný trénink</p>
    <p class="muted small">Každý dokončený trénink se tu uloží – série, váhy, čas i hudba.</p>
    <a class="btn primary" href="#/home">Jít na dnešní trénink</a>
  </section>`;
  return `<p class="foot hint">Podrž záznam pro další možnosti</p><div class="group">${ss.slice().reverse().slice(0, 50).map((s) => `<details class="item hist" data-long="session" data-id="${s.id}">
    <summary class="row gap">
      <span class="num">${s.dayKey}</span>
      <span class="grow"><b>${fmtDate(parseISO(s.date))} · ${esc(dayName(s.dayKey, planOf(s)))}</b><small>${Math.round((s.end - s.start) / 60000)} min · ${fmtNum(sessionVolume(s))} kg${s.prs ? ` · ${s.prs}× rekord` : ''}${s.tracks?.length ? ` · ${s.tracks.length} skladeb` : ''}</small></span>
      ${icon('down', 'chev')}
    </summary>
    <ul class="histex">${s.exercises.map((e) => { const ex = EXERCISES[e.id]; if (!ex) return ''; const d = e.sets.filter((x) => x.done); return d.length ? `<li><span>${esc(ex.name)}</span><span class="muted">${d.map((x) => (hasKg(ex) ? `${fmtKg(x.kg)}×${x.reps}` : x.reps)).join(', ')}</span></li>` : ''; }).join('')}</ul>
    <button class="link small danger" data-action="del-session" data-id="${s.id}">${icon('trash', 'sm')} Smazat</button>
  </details>`).join('')}</div>`;
}

function progressMusic() {
  const st = S();
  const cid = st.settings.spotifyClientId;
  const connected = cid && spotify.isConnected();
  const all = st.sessions.flatMap((s) => s.tracks || []);
  const counts = {};
  const byId = {};
  all.forEach((t) => { counts[t.id] = (counts[t.id] || 0) + 1; byId[t.id] = t; });
  const top = Object.keys(counts).sort((x, y) => counts[y] - counts[x]).map((id) => byId[id]);

  const status = !cid
    ? `<section class="card">
        <b>Propoj Spotify</b>
        <p class="muted small">Ke každému tréninku se uloží, co hrálo. Jedním ťuknutím z toho pak uděláš playlist.</p>
        <ol class="bullets small">
          <li><a href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener">developer.spotify.com/dashboard</a> → Create app</li>
          <li>Redirect URI: <button class="copy-line" data-action="copy-text" data-text="${esc(spotify.redirectUri())}"><code>${esc(spotify.redirectUri())}</code>${icon('copy', 'sm')}</button></li>
          <li>Zaškrtni Web API, ulož, zkopíruj Client ID</li>
          <li>Vlož ho v <a href="#/settings">Nastavení</a></li>
        </ol>
      </section>`
    : connected
      ? `<section class="card row-card"><span class="tile-ic good">${icon('music')}</span><div class="grow"><small>Spotify připojeno</small><b id="np-music">Načítám…</b></div><button class="link small muted" data-action="sp-disconnect">Odpojit</button></section>`
      : `<section class="card row-card"><span class="tile-ic">${icon('music')}</span><div class="grow"><b>Spotify</b><small>Client ID je nastavené</small></div><button class="btn sm primary" data-action="sp-login">Připojit</button></section>`;

  return `
  ${status}
  <section class="tiles three">
    <div><b>${all.length}</b><small>přehrání</small></div>
    <div><b>${top.length}</b><small>skladeb</small></div>
    <div><b>${st.sessions.filter((s) => s.tracks?.length).length}</b><small>tréninků</small></div>
  </section>
  ${top.length ? `
    <div class="btn-row">
      <button class="btn primary" data-action="sp-playlist" data-n="50" ${connected ? '' : 'disabled'}>Playlist Top 50</button>
      <button class="btn" data-action="sp-playlist" data-n="0" ${connected ? '' : 'disabled'}>Všechno (${top.length})</button>
    </div>
    <h2 class="sec">Nejhranější v gymu</h2>
    <div class="group">${trackList(top.slice(0, 100), counts)}</div>`
    : '<section class="empty"><p>Zatím žádná hudba.</p><p class="muted small">Pusť Spotify a jdi cvičit. Po tréninku se tu objeví, co hrálo.</p></section>'}`;
}

async function loadMusicExtras() {
  const cid = S().settings.spotifyClientId;
  const el = document.getElementById('np-music');
  if (!el || !cid || !spotify.isConnected()) return;
  try {
    const [user, t] = await Promise.all([spotify.me(cid), spotify.nowPlaying(cid)]);
    el.textContent = t ? `${t.name} – ${t.artists}` : (user.display_name || user.id);
  } catch (e) { el.textContent = 'Chyba: ' + e.message; }
}

// Rozpis objemu za týden: ať je vidět, z čeho to číslo je.
function volBreakdown(week) {
  const ws = sessionsInWeek(parseISO(week));
  const d = parseISO(week);
  const title = `Týden od ${d.getDate()}. ${d.getMonth() + 1}.`;
  if (volMetric === 'sets') {
    const intro = '<p class="muted small">Počet hotových sérií za týden (i cviky s vlastní vahou). Pro růst svalů je to nejužitečnější číslo – drž ho stabilní a postupně ho zvedej.</p>';
    if (!ws.length) return `${intro}<p class="small">${title}: žádný trénink.</p>`;
    const rows = {};
    ws.forEach((s) => s.exercises.forEach((e) => { const n = e.sets.filter((x) => x.done).length; if (n && EXERCISES[e.id]) rows[e.id] = (rows[e.id] || 0) + n; }));
    const total = Object.values(rows).reduce((a, b) => a + b, 0);
    return `${intro}<ul class="vol-list"><li class="hd"><span>${title}</span></li>${Object.entries(rows).map(([id, n]) => `<li><span>${esc(EXERCISES[id].name)}</span><b>${n}</b></li>`).join('')}<li class="total"><span>Celkem</span><b>${total} sérií</b></li></ul>`;
  }
  const intro = `<p class="muted small">Objem = <b>váha × opakování</b> ze všech hotových sérií, sečteno za týden. Není to jedna váha najednou, ale všechno, co jsi za týden celkem zvedl. Jednoručky se počítají obě (×2), cviky na každou stranu taky ×2. Vlastní váha a výdrže se nepočítají. Důležitý je trend, ne samotné číslo.</p>`;
  if (!ws.length) return `${intro}<p class="small">${title}: žádný trénink.</p>`;
  const rows = {};
  ws.forEach((s) => s.exercises.forEach((e) => {
    const ex = EXERCISES[e.id];
    if (!ex || !hasKg(ex)) return;
    const done = e.sets.filter((x) => x.done);
    if (!done.length) return;
    const r = rows[e.id] || (rows[e.id] = { ex, parts: [], sum: 0 });
    done.forEach((x) => { r.parts.push(`${fmtKg(x.kg)}×${x.reps}`); r.sum += setVolume(ex, x); });
  }));
  const total = Object.values(rows).reduce((a, r) => a + r.sum, 0);
  const why = (ex) => [ex.unit === 'db' ? '×2 činky' : '', ex.perSide ? '×2 strany' : ''].filter(Boolean).join(' ');
  return `${intro}<ul class="vol-list"><li class="hd"><span>${title}</span><span>kg × opak.</span></li>${Object.values(rows).map((r) => `<li><span>${esc(r.ex.name)}<small>${r.parts.join(' + ')}${why(r.ex) ? ` · ${why(r.ex)}` : ''}</small></span><b>${fmtNum(r.sum)}</b></li>`).join('')}<li class="total"><span>Celkem</span><b>${fmtNum(total)} kg</b></li></ul>`;
}

// SVG grafy – jedna řada, jedna barva; ťuknutí ukáže hodnotu v popisku.
function barChart(data, capId, unit = 'kg', sel = null) {
  const W = 320, H = 132, pb = 18, pt = 4;
  const max = Math.max(1, ...data.map((d) => d.value));
  const bw = W / data.length;
  const ih = H - pb - pt;
  const bars = data.map((d, i) => {
    const h = d.value ? Math.max(4, (d.value / max) * ih) : 0;
    const x = i * bw + 3, w = bw - 6, y = H - pb - h, r = Math.min(4, w / 2, h);
    const path = h ? `M${x},${H - pb} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${H - pb} Z` : '';
    const label = `${d.label}: ${fmtNum(d.value)} ${unit} · ${d.count}× trénink`;
    return `<g class="hit ${d.week && d.week === sel ? 'sel' : ''}" data-cap="${capId}" data-label="${esc(label)}" ${d.week ? `data-week="${d.week}"` : ''} tabindex="0"><rect x="${i * bw}" y="0" width="${bw}" height="${H}" fill="transparent"/>${path ? `<path d="${path}" class="mark"/>` : `<rect x="${x}" y="${H - pb - 2}" width="${w}" height="2" rx="1" class="ghost"/>`}</g>
      ${i % 3 === 0 || i === data.length - 1 ? `<text x="${i * bw + bw / 2}" y="${H - 3}" class="axis" text-anchor="middle">${esc(d.label)}</text>` : ''}`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Týdenní objem">${bars}</svg>`;
}

function lineChart(data, capId, unit = '') {
  const W = 320, H = 132, pb = 18, pt = 10, px = 8;
  const vals = data.map((d) => d.value);
  const mn = Math.min(...vals) - 1, mx = Math.max(...vals) + 1;
  const X = (i) => px + (data.length === 1 ? 0 : (i / (data.length - 1)) * (W - 2 * px));
  const Y = (v) => pt + (1 - (v - mn) / (mx - mn)) * (H - pb - pt);
  const pts = data.map((d, i) => `${X(i)},${Y(d.value)}`).join(' ');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Vývoj váhy">
    <line x1="0" x2="${W}" y1="${Y(mx - 1)}" y2="${Y(mx - 1)}" class="grid"/>
    <line x1="0" x2="${W}" y1="${Y(mn + 1)}" y2="${Y(mn + 1)}" class="grid"/>
    <text x="${W}" y="${Y(mx - 1) - 4}" class="axis" text-anchor="end">${fmtKg(mx - 1)}</text>
    <text x="${W}" y="${Y(mn + 1) - 4}" class="axis" text-anchor="end">${fmtKg(mn + 1)}</text>
    <polyline points="${pts}" class="line"/>
    ${data.map((d, i) => `<g class="hit" data-cap="${capId}" data-label="${esc(d.label)}: ${fmtKg(d.value)}${unit}" tabindex="0"><circle cx="${X(i)}" cy="${Y(d.value)}" r="14" fill="transparent"/><circle cx="${X(i)}" cy="${Y(d.value)}" r="4" class="dot"/></g>`).join('')}
  </svg>`;
}

function spark(vals) {
  const W = 72, H = 26;
  const mn = Math.min(...vals), mx = Math.max(...vals);
  const pts = vals.map((v, i) => `${(i / (vals.length - 1)) * (W - 4) + 2},${H - 3 - ((v - mn) / (mx - mn || 1)) * (H - 6)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline points="${pts}"/></svg>`;
}

// ---------- settings ----------
VIEWS.settings = () => {
  const st = S();
  const p = st.profile, s = st.settings;
  const sync = store.getSyncStatus();
  const hasBody = p.weight > 0 && p.height > 0 && p.age > 0; // bez údajů není z čeho počítat
  const bmi = p.weight / ((p.height / 100) ** 2);
  const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + 5;
  const tdee = bmr * 1.45;
  const cut = Math.round((tdee - 350) / 50) * 50;
  const prot = Math.round(p.weight * 2 / 5) * 5;

  const field = (path, label, type = 'text', extra = '') => {
    const [grp, key] = path.split('.');
    return `<label class="item field"><span>${label}</span><input class="inp" type="${type}" data-field="${path}" value="${esc(st[grp][key] ?? '')}" ${extra}></label>`;
  };

  return `
  <header class="hdr sub">
    <button class="icon-btn" data-action="back" aria-label="Zpět">${icon('back')}</button>
    <h1>Nastavení</h1>
    <span></span>
  </header>

  <h2 class="sec">Vzhled</h2>
  <div class="group">
    <div class="item">
      <div class="seg full">${[['auto', 'Automaticky'], ['dark', 'Tmavý'], ['light', 'Světlý']].map(([k, l]) => `<button class="${(s.theme || 'auto') === k ? 'on' : ''}" data-action="theme" data-v="${k}">${l}</button>`).join('')}</div>
    </div>
    <div class="item swatches">
      ${ACCENTS.map(([k, l]) => `<button class="sw ${(s.accent || 'mono') === k ? 'on' : ''}" data-action="accent" data-v="${k}" data-accent-preview="${k}" aria-label="${l}"><i></i><small>${l}</small></button>`).join('')}
    </div>
  </div>

  <h2 class="sec">Profil</h2>
  <div class="group">
    ${field('profile.name', 'Jméno', 'text', 'placeholder="Tvoje jméno"')}
    ${field('profile.goal', 'Název sezóny')}
    ${field('profile.weight', 'Váha (kg)', 'text', 'inputmode="decimal"')}
    ${field('profile.height', 'Výška (cm)', 'text', 'inputmode="numeric"')}
    ${field('profile.age', 'Věk', 'text', 'inputmode="numeric"')}
    <div class="item">
      <div class="tiles three flat">
        <div><b>${hasBody ? bmi.toLocaleString('cs-CZ', { maximumFractionDigits: 1 }) : '–'}</b><small>BMI</small></div>
        <div><b>${hasBody ? fmtNum(cut) : '–'}</b><small>kcal / den</small></div>
        <div><b>${hasBody ? `${prot} g` : '–'}</b><small>bílkovin</small></div>
      </div>
      <p class="muted xs">${hasBody ? `Mírný deficit ~350 kcal pod udržovací (~${fmtNum(tdee)} kcal) = méně tuku, sval zůstane. Max ~0,5 kg týdně. Orientační odhad.` : 'Vyplň váhu, výšku a věk a appka spočítá BMI, kalorie a bílkoviny.'}</p>
    </div>
  </div>

  <h2 class="sec">Tréninkový plán</h2>
  <div class="group">
    <div class="item">
      <div class="seg full">${Object.entries(PLANS).map(([k, v]) => `<button class="${planKey() === k ? 'on' : ''}" data-action="plan-mode" data-v="${k}">${esc(v.name)}</button>`).join('')}</div>
      <p class="muted xs">${Object.entries(daysOf()).map(([k]) => `${k}: ${esc(dayName(k))}`).join(' · ')}</p>
    </div>
  </div>
  <p class="foot"><b>Můj gym</b>: jedna část těla na den, bez strojů na nohy. <b>Dylanův režim</b>: původní plán na celé tělo pro gym se všemi stroji. Váhy, historie i XP zůstávají při přepnutí stejné.</p>

  <h2 class="sec">Vybavení posilovny</h2>
  <div class="group">${equipRows(['db', 'bar', 'ez', 'machine'])}</div>
  <p class="foot">Appka pak doporučuje jen váhy, které v gymu jsou, a ± skáče po nich. Když v tréninku zvolíš jinou váhu, než je v plánu, přepočítá opakování, aby to bylo stejně náročné.</p>

  <h2 class="sec">GYM28</h2>
  <div class="group">
    ${field('settings.gymUrl', 'Odkaz na rezervace', 'url')}
    ${field('settings.slotStart', 'Obvyklý začátek', 'time')}
    ${field('settings.slotEnd', 'Obvyklý konec', 'time')}
  </div>
  <p class="foot">GYM28 nemá veřejné API – platba a kód zůstávají na jejich webu. Máš-li přímý odkaz na jejich kalendář, vlož ho sem.</p>

  <h2 class="sec">Připomínky</h2>
  <div class="group">
    ${field('settings.remindMorning', 'Ráno v den tréninku', 'time')}
    ${field('settings.remindBefore', 'Před tréninkem (min)', 'text', 'inputmode="numeric"')}
    ${field('settings.bookAhead', 'Rezervovat – dní předem', 'text', 'inputmode="numeric"')}
    ${field('settings.bookRemindAt', 'Rezervovat – v kolik', 'time')}
  </div>
  <p class="foot">Platí pro nově přidané připomínky. Ranní připomínku vypneš smazáním času, tu před tréninkem nulou.</p>

  <h2 class="sec">Cloud záloha · Supabase</h2>
  <div class="group">
    ${field('settings.supabaseUrl', 'Project URL', 'url', 'placeholder="https://xxxx.supabase.co"')}
    ${field('settings.supabaseKey', 'Anon key', 'password', 'autocomplete="off"')}
    ${field('settings.syncId', 'Sync kód', 'text', 'autocomplete="off" placeholder="stejný na všech zařízeních"')}
    <div class="item row between"><span class="small ${sync.ok === false ? 'danger' : 'muted'}">${esc(sync.msg)}</span><div class="row gap"><button class="btn sm" data-action="sync-now">${icon('refresh', 'sm')} Sync</button><button class="btn sm ghost" data-action="sync-pull">Stáhnout</button></div></div>
    <details class="item">
      <summary class="row between"><span>Jak nastavit</span>${icon('down', 'chev')}</summary>
      <ol class="bullets small">
        <li>Založ zdarma projekt na <a href="https://supabase.com" target="_blank" rel="noopener">supabase.com</a>.</li>
        <li>SQL Editor → spusť:</li>
      </ol>
      <pre>create table gym_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);
alter table gym_state enable row level security;
create policy "own row" on gym_state for all
  to anon using (true) with check (true);</pre>
      <button class="btn sm" data-action="copy-text" data-text="${esc(SUPABASE_SQL)}">${icon('copy', 'sm')} Kopírovat SQL</button>
      <ol class="bullets small" start="3">
        <li>Project Settings → API: zkopíruj URL a anon key.</li>
        <li>Vymysli dlouhý sync kód (3 náhodná slova).</li>
      </ol>
    </details>
  </div>

  <h2 class="sec">Spotify</h2>
  <div class="group">
    ${field('settings.spotifyClientId', 'Client ID', 'text', 'autocomplete="off"')}
    <button class="item copy-line" data-action="copy-text" data-text="${esc(spotify.redirectUri())}"><span class="grow"><small>Redirect URI · ťukni pro kopírování</small><code>${esc(spotify.redirectUri())}</code></span>${icon('copy')}</button>
    ${s.spotifyClientId ? `<div class="item row between"><span>${spotify.isConnected() ? 'Připojeno' : 'Nepřipojeno'}</span>${spotify.isConnected() ? '<button class="btn sm ghost" data-action="sp-disconnect">Odpojit</button>' : '<button class="btn sm primary" data-action="sp-login">Připojit</button>'}</div>` : ''}
  </div>

  <h2 class="sec">Ostatní</h2>
  <div class="group">
    <label class="item row between"><span>Zvuk na konci pauzy</span><input type="checkbox" class="toggle" data-field="settings.sound" ${s.sound ? 'checked' : ''}></label>
    <button class="item row between" data-action="export"><span>Exportovat zálohu</span>${icon('chev', 'chev')}</button>
    <button class="item row between" data-action="backup-copy"><span>Zkopírovat zálohu do schránky</span>${icon('copy', 'chev')}</button>
    <button class="item row between" data-action="backup-paste"><span>Vložit zálohu ze schránky</span>${icon('chev', 'chev')}</button>
    <label class="item row between"><span>Importovat zálohu</span>${icon('chev', 'chev')}<input type="file" accept="application/json" data-action="import" hidden></label>
    <button class="item row between danger" data-action="reset-season"><span>Restartovat sezónu</span><small class="muted">váhy zůstanou</small></button>
  </div>
  ${p.startDate ? `<p class="foot">Sezóna začala ${fmtDate(parseISO(p.startDate))} ${parseISO(p.startDate).getFullYear()}.</p>` : ''}
  <p class="foot center">BeConsistent · verze ${APP_VERSION} · data jsou u tebe</p>
  <p class="foot center">displej ${viewportInfo.screen} · okno ${viewportInfo.inner} · appka ${viewportInfo.h}${viewportInfo.standalone ? ' · z plochy' : ''}</p>`;
};

// ---------- vybavení: nastavení ----------
function dbPreview(L) {
  const part = (arr) => (arr.length <= 4 ? arr.map(fmtKg).join(', ') : `${fmtKg(arr[0])}, ${fmtKg(arr[1])} … ${fmtKg(arr[arr.length - 1])}`);
  const light = L.filter((v) => v <= 10 + 1e-9), heavy = L.filter((v) => v > 10 + 1e-9);
  return [light, heavy].filter((x) => x.length).map(part).join(', ') + ' kg';
}
function equipRows(kinds) {
  const c = eqCfg();
  const seg = (k, opts, cur) => `<div class="seg">${opts.map((v) => `<button class="${Math.abs(cur - v) < 1e-9 ? 'on' : ''}" data-action="eq" data-k="${k}" data-v="${v}">${fmtKg(v)}</button>`).join('')}</div>`;
  const out = [];
  if (kinds.includes('db')) {
    out.push(`<div class="item eq">
      <b>Jednoručky</b><small>${dbPreview(dbList())}</small>
      <div class="eq-row"><span>do 10 kg po</span>${seg('eqDbLight', [1, 2, 2.5], c.dbLight)}</div>
      <div class="eq-row"><span>nad 10 kg po</span>${seg('eqDbHeavy', [1, 2, 2.5, 5], c.dbHeavy)}</div>
      <label class="eq-row"><span>nejtěžší (kg)</span><input class="inp sm" data-field="settings.eqDbMax" value="${fmtKg(c.dbMax)}" inputmode="decimal" enterkeyhint="done"></label>
    </div>`);
  }
  if (kinds.includes('bar')) {
    out.push(`<div class="item eq">
      <b>Osa s kotouči</b><small>od ${fmtKg(c.bar)} kg po ${fmtKg(c.plate * 2)} kg (kotouč na každou stranu)</small>
      <div class="eq-row"><span>osa (kg)</span>${seg('eqBar', [10, 15, 20], c.bar)}</div>
      <div class="eq-row"><span>nejmenší kotouč</span>${seg('eqPlate', [1.25, 2.5, 5], c.plate)}</div>
    </div>`);
  }
  if (kinds.includes('ez')) {
    out.push(`<div class="item eq">
      <b>EZ osa (zahnutá)</b><small>od ${fmtKg(c.ez)} kg po ${fmtKg(c.plate * 2)} kg</small>
      <div class="eq-row"><span>osa (kg)</span>${seg('eqEz', [7.5, 10, 12.5], c.ez)}</div>
    </div>`);
  }
  if (kinds.includes('machine')) {
    out.push(`<div class="item eq">
      <b>Stroje a kladky</b><small>závaží po ${fmtKg(c.machine)} kg</small>
      <div class="eq-row"><span>po (kg)</span>${seg('eqMachine', [1.25, 2.5, 5, 10], c.machine)}</div>
    </div>`);
  }
  return out.join('');
}

// Po změně vybavení: cviky, které ještě nezačaly, dostanou nové cíle;
// u rozjetého cviku se nehotové série posunou na nejbližší dostupnou váhu.
function reSnapActive() {
  const a = S().active;
  if (!a) return;
  const phase = phaseFor(a.week);
  store.update((st) => {
    st.active.exercises.forEach((E) => {
      const ex = EXERCISES[E.id];
      if (!ex || !hasKg(ex)) return;
      if (!E.sets.some((x) => x.done)) {
        const t = targetFor(E.id, phase);
        E.targetKg = t.kg;
        E.planReps = t.reps;
        E.sets.forEach((x) => { x.kg = t.kg; x.reps = t.reps; });
      } else {
        E.sets.forEach((x) => { if (!x.done) { x.kg = snapKg(ex, x.kg); x.reps = adjReps(E, x.kg); } });
      }
    });
  }, { sync: false });
}

// Vymění aktuální cvik za náhradu. Hotové série zůstanou u původního cviku
// (jako samostatný záznam), zbytek sérií se udělá s náhradou.
function swapExercise(newId, remember) {
  const a = S().active;
  const i = a.exIdx;
  const E = a.exercises[i];
  const orig = E.orig || E.id;
  if (newId === E.id || !EXERCISES[newId]) return;
  const phase = phaseFor(a.week);
  const nex = EXERCISES[newId];
  const t = targetFor(newId, phase);
  const done = E.sets.filter((x) => x.done);
  const left = Math.max(1, E.sets.length - done.length);
  store.update((st) => {
    const A = st.active;
    const X = A.exercises[i];
    const fresh = {
      id: newId,
      orig: newId === orig ? undefined : orig,
      targetKg: t.kg,
      planReps: t.reps,
      targetReps: repsFor(nex, phase),
      ss: X.ss,
      ssg: X.ssg,
      sets: Array.from({ length: left }, () => ({ kg: t.kg, reps: t.reps, done: false })),
      feel: null,
      skipped: false,
    };
    if (!done.length) A.exercises[i] = fresh;
    else {
      const kept = { ...X, sets: done, ss: null, ssg: null, feel: X.feel || 'ok' };
      // hotová část jde na stranu, kde není parťák ze supersérie
      if (X.ss === 'second') A.exercises.splice(i, 1, fresh, kept);
      else { A.exercises.splice(i, 1, kept, fresh); A.exIdx = i + 1; }
    }
    A.rest = null;
    if (remember) rememberSwap(st, planOf(a), orig, newId);
  }, { sync: !!remember });
  haptic('success');
  toast(remember ? `Vyměněno a zapamatováno: ${nex.name}` : `Dnes místo toho: ${nex.name}`);
}

// ---------- kalendář (.ics) ----------
// Stejný postup jako osvědčené „add to calendar" knihovny: data: URL + download.
// Safari na iPhonu pak nabídne „Přidat do kalendáře"; Android/počítač soubor stáhne.
function saveIcs(text, name) {
  const a = document.createElement('a');
  a.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(text);
  a.download = name + '.ics';
  a.rel = 'noopener';
  a.target = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ? '_self' : '_blank';
  document.body.appendChild(a);
  a.click();
  a.remove();
}
// Záloha, když se kalendář sám neotevře: sdílet soubor (Pošta, Zprávy, Soubory…).
function shareIcs(text, name) {
  const file = new File([text], name + '.ics', { type: 'text/calendar' });
  if (navigator.canShare?.({ files: [file] })) navigator.share({ files: [file], title: 'Trénink GYM28' }).catch(() => {});
  else saveIcs(text, name);
}
function slotIcsFor(ds) {
  const st = S().settings;
  const t = slotTimes(ds);
  return slotIcs({ date: ds, start: t.start, end: t.end, code: S().bookings[ds]?.code || '', morning: st.remindMorning, before: numSetting(st.remindBefore, 60, 0, 600), url: st.gymUrl });
}
function reminderSummary() {
  const st = S().settings;
  const parts = [];
  if (isTime(st.remindMorning)) parts.push(`ráno v ${st.remindMorning}`);
  const b = numSetting(st.remindBefore, 60, 0, 600);
  if (b) parts.push(`${beforeLabel(b)} předem`);
  return parts.length ? parts.join(' a ') : 'žádné (zapneš v Nastavení)';
}

function slotText(dateIso) {
  const d = parseISO(dateIso);
  const time = slotLabel(dateIso);
  return `${WD_LONG[d.getDay()]} ${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}${time ? `, ${time}` : ''}`;
}

// Rezervace: na jaký čas, kód ke dveřím, připomínky do kalendáře.
function openBookingSheet(ds) {
  const b = S().bookings[ds] || {};
  const t = slotTimes(ds);
  const d = parseISO(ds);
  menuItems = [];
  $menu.innerHTML = `<div class="backdrop" data-action="menu-close"></div>
  <div class="sheet" role="dialog" aria-label="Rezervace">
    <div class="grabber"></div>
    <div class="row between sheet-hd"><h3>Rezervace · ${esc(fmtDate(d))}</h3><button class="icon-btn sm" data-action="menu-close" aria-label="Zavřít">${icon('x')}</button></div>
    <p class="muted small sheet-p">Na kolik máš rezervaci? Když nedostaneš svůj obvyklý čas, nastav tady ten skutečný.</p>
    <div class="group">
      <label class="item field"><span>Od</span><input class="inp" type="time" id="bk-start" value="${esc(t.start)}"></label>
      <label class="item field"><span>Do</span><input class="inp" type="time" id="bk-end" value="${esc(t.end)}"></label>
      <label class="item field"><span>Kód ke dveřím</span><input class="inp" id="bk-code" value="${esc(b.code || '')}" placeholder="přijde e-mailem" autocomplete="off" enterkeyhint="done"></label>
    </div>
    <div class="btn-col">
      <button class="btn primary" data-action="bk-save" data-cal="1" data-date="${ds}">${icon('cal', 'sm')} Uložit + připomínky do kalendáře</button>
      <button class="btn" data-action="bk-save" data-date="${ds}">Jen uložit</button>
      ${b.booked ? `<button class="btn ghost danger" data-action="bk-cancel" data-date="${ds}">Nemám rezervaci</button>` : ''}
    </div>
    <p class="foot">Připomínky: ${esc(reminderSummary())}.<br>Kalendář se neotevřel? <button class="link small" data-action="bk-save" data-share="1" data-date="${ds}">Uložit a sdílet soubor</button></p>
  </div>`;
}

function saveBooking(ds) {
  const startIn = document.getElementById('bk-start')?.value;
  const start = isTime(startIn) ? startIn : slotTimes(ds).start;
  if (!start) return false;
  const endIn = document.getElementById('bk-end')?.value;
  const end = isTime(endIn) && endIn !== start ? endIn : fromMin(toMin(start) + slotLen());
  const code = (document.getElementById('bk-code')?.value || '').trim();
  store.update((st) => {
    const b = st.bookings[ds] || {};
    Object.assign(b, { booked: true, start, end, code });
    st.bookings[ds] = b;
  });
  return true;
}

// ---------- záloha přes schránku (funguje i v appce z plochy, i při přechodu na jinou adresu) ----------
function importData(data) {
  if (!data || !Array.isArray(data.sessions)) throw new Error('neplatná záloha');
  if (!confirm(`Nahradit data v tomhle zařízení zálohou (${data.sessions.length} tréninků)?`)) return false;
  const keep = { ...S().settings };
  store.replaceAll(data);
  store.update((st) => { st.settings.supabaseKey = keep.supabaseKey; });
  applyTheme();
  return true;
}
function openPasteSheet() {
  menuItems = [];
  $menu.innerHTML = `<div class="backdrop" data-action="menu-close"></div>
  <div class="sheet" role="dialog" aria-label="Vložit zálohu">
    <div class="grabber"></div>
    <div class="row between sheet-hd"><h3>Vložit zálohu</h3><button class="icon-btn sm" data-action="menu-close" aria-label="Zavřít">${icon('x')}</button></div>
    <p class="muted small sheet-p">Na staré adrese appky dej Nastavení → Zkopírovat zálohu do schránky. Tady ji vlož a potvrď.</p>
    <textarea class="inp area" id="paste-data" placeholder="Sem vlož zálohu" autocomplete="off" spellcheck="false"></textarea>
    <div class="btn-col">
      <button class="btn primary" data-action="backup-import">Importovat</button>
    </div>
  </div>`;
}

// ---------- workout helpers for events ----------
function markSetDone() {
  const a = S().active;
  const e = activeEx();
  const ex = EXERCISES[e.id];
  const cur = e.sets.findIndex((s) => !s.done);
  if (cur === -1) return;
  store.update((st) => { st.active.exercises[st.active.exIdx].sets[cur].done = true; }, { sync: false });
  haptic('success');
  const pIdx = e.ss === 'first' ? a.exIdx + 1 : e.ss === 'second' ? a.exIdx - 1 : -1;
  const partner = pIdx >= 0 ? S().active.exercises[pIdx] : null;
  if (partner && partner.sets.some((s) => !s.done)) {
    store.update((st) => { st.active.exIdx = pIdx; }, { sync: false });
    if (e.ss === 'first') toast(`Bez pauzy → ${EXERCISES[partner.id].name}`);
    else startRest(ex.rest, 'Pauza · supersérie', nextLabel());
    scrollTop();
    return;
  }
  if (cur < e.sets.length - 1) startRest(ex.rest, 'Pauza', nextLabel());
}

function goNextExercise(skip = false) {
  const a = S().active;
  const last = a.exIdx >= a.exercises.length - 1;
  store.update((st) => {
    const E = st.active.exercises[st.active.exIdx];
    if (skip && !E.sets.some((s) => s.done)) E.skipped = true;
    if (!skip && !E.feel) E.feel = 'ok';
    if (last) st.active.step = 'cooldown'; else st.active.exIdx++;
  }, { sync: false });
  if (!last && !skip) {
    const nx = EXERCISES[S().active.exercises[S().active.exIdx].id];
    startRest(90, 'Přesun na další cvik', nx.name);
  }
  scrollTop();
}

// ---------- events ----------
document.addEventListener('click', async (ev) => {
  const hit = ev.target.closest('.hit[data-cap]');
  if (hit) {
    const cap = document.getElementById(hit.dataset.cap);
    if (cap) cap.textContent = hit.dataset.label;
    hit.parentNode.querySelectorAll('.hit.sel').forEach((h) => h.classList.remove('sel'));
    hit.classList.add('sel');
    const br = document.getElementById('vol-break');
    if (hit.dataset.week && br) { volWeek = hit.dataset.week; br.innerHTML = volBreakdown(volWeek); }
  }
  const el = ev.target.closest('[data-action]');
  if (!el || el.tagName === 'INPUT') return;
  const act = el.dataset.action;
  ensureAudio();
  const a = S().active;
  const upd = (fn) => store.update(fn, { sync: false });

  switch (act) {
    case 'start': startWorkout(el.dataset.day); break;
    case 'resume': go('workout'); break;
    case 'pause': go('home'); break;
    case 'back': if (history.length > 1) history.back(); else go('home'); break;
    case 'preview': previewDay = el.dataset.day; render(); break;
    case 'tip': document.getElementById('tiptext').textContent = randomTip(); break;
    case 'plan-mode':
      if (!PLANS[el.dataset.v] || el.dataset.v === planKey()) break;
      store.update((st) => { st.settings.plan = el.dataset.v; });
      previewDay = null; planOpen = null;
      haptic('success'); toast(`Plán: ${PLANS[planKey()].name}`); render(); break;
    case 'theme': store.update((st) => { st.settings.theme = el.dataset.v; }); applyTheme(); render(); break;
    case 'accent': store.update((st) => { st.settings.accent = el.dataset.v; }); applyTheme(); render(); break;
    case 'warm': upd((st) => { st.active.warm[+el.dataset.i] = !st.active.warm[+el.dataset.i]; }); render(); break;
    case 'cool': upd((st) => { st.active.cool[+el.dataset.i] = !st.active.cool[+el.dataset.i]; }); render(); break;
    case 'warm-done':
      upd((st) => { st.active.step = 'ex'; }); render(); scrollTop();
      try { if (!localStorage.getItem('bc_hint_gestures')) { localStorage.setItem('bc_hint_gestures', '1'); setTimeout(() => toast('Tip: podrž ± · přejeď do strany · podrž sérii'), 400); } } catch { /* */ }
      break;
    case 'sheet': sheetOpen = 'list'; render(); break;
    case 'tech': sheetOpen = 'tech'; render(); break;
    case 'swap': sheetOpen = 'swap'; render(); break;
    case 'equip': sheetOpen = 'equip'; render(); break;
    case 'swap-to': sheetOpen = false; swapExercise(el.dataset.id, swapRemember); render(); scrollTop(); break;
    case 'plan-swap': {
      const { orig, id } = el.dataset;
      store.update((st) => rememberSwap(st, planKey(), orig, id));
      haptic('success');
      toast(id === orig ? `Zpátky na: ${EXERCISES[id].name}` : `Teď v plánu: ${EXERCISES[id].name}`);
      planOpen = el.dataset.key; render(); planOpen = null; break;
    }
    case 'eq': {
      const k = el.dataset.k;
      if (!k.startsWith('eq')) break;
      store.update((st) => { st.settings[k] = +el.dataset.v; });
      reSnapActive(); render(); break;
    }
    case 'reset-kg':
      upd((st) => { const E = st.active.exercises[st.active.exIdx]; E.sets.forEach((x) => { if (!x.done) { x.kg = E.targetKg; x.reps = planRepsOf(E); } }); });
      render(); break;
    case 'vol-metric': volMetric = el.dataset.v === 'sets' ? 'sets' : 'kg'; render(); break;
    case 'sheet-close': sheetOpen = false; render(); break;
    case 'jump': upd((st) => { st.active.exIdx = +el.dataset.i; st.active.step = 'ex'; st.active.rest = null; }); sheetOpen = false; render(); scrollTop(); break;
    case 'kg':
    case 'reps': stepValue(el); render(); break;
    case 'menu-item': { const fn = menuItems[+el.dataset.k]?.run; closeMenu(); fn?.(); break; }
    case 'menu-close': closeMenu(); break;
    case 'set-done': markSetDone(); render(); break;
    case 'undo-set': upd((st) => { st.active.exercises[st.active.exIdx].sets[+el.dataset.i].done = false; }); render(); break;
    case 'add-set': upd((st) => { const E = st.active.exercises[st.active.exIdx]; const last = E.sets[E.sets.length - 1]; E.sets.push({ kg: last.kg, reps: last.reps, done: false }); }); render(); break;
    case 'rm-set': upd((st) => { const E = st.active.exercises[st.active.exIdx]; if (E.sets.length > 1 && !E.sets[E.sets.length - 1].done) E.sets.pop(); }); render(); break;
    case 'feel': upd((st) => { st.active.exercises[st.active.exIdx].feel = el.dataset.v; }); render(); break;
    case 'next-ex': goNextExercise(false); render(); break;
    case 'skip-ex': sheetOpen = false; goNextExercise(true); render(); break;
    case 'rest-add': upd((st) => { const r = st.active.rest; r.until += +el.dataset.d * 1000; r.total = Math.max(r.total, (r.until - Date.now()) / 1000); r.beeped = false; }); document.getElementById('rest')?.classList.remove('go'); tick(); break;
    case 'rest-skip': upd((st) => { st.active.rest = null; }); render(); break;
    case 'finish': finishWorkout(); break;
    case 'finish-now':
      if (confirm('Ukončit trénink a uložit, co je hotové?')) finishWorkout();
      break;
    case 'discard':
      if (confirm('Opravdu zahodit celý trénink? Nic se neuloží.')) { store.update((st) => { st.active = null; }); sheetOpen = false; go('home'); }
      break;
    case 'toggle-book':
    case 'book-open': openBookingSheet(el.dataset.date); break;
    case 'bk-save': {
      const ds = el.dataset.date;
      if (!saveBooking(ds)) { toast('Zadej čas začátku'); break; }
      closeMenu();
      // kalendář se musí otevřít hned v rámci ťuknutí (jinak ho iOS zablokuje)
      if (el.dataset.cal) saveIcs(slotIcsFor(ds), `gym28-${ds}`);
      else if (el.dataset.share) shareIcs(slotIcsFor(ds), `gym28-${ds}`);
      else toast('Uloženo');
      haptic('success');
      render(); break;
    }
    case 'bk-cancel': {
      const ds = el.dataset.date;
      store.update((st) => { const b = st.bookings[ds] || {}; b.booked = false; delete b.start; delete b.end; st.bookings[ds] = b; });
      closeMenu(); toast('Odškrtnuto · událost v kalendáři smaž ručně'); render(); break;
    }
    case 'backup-copy':
      try { await navigator.clipboard.writeText(store.exportJson()); haptic('success'); toast('Záloha je ve schránce'); } catch { toast('Kopírování se nepovedlo'); }
      break;
    case 'backup-paste': openPasteSheet(); break;
    case 'backup-import': {
      const txt = document.getElementById('paste-data')?.value.trim();
      try {
        if (importData(JSON.parse(txt || ''))) { closeMenu(); toast('Import hotový'); render(); }
      } catch (e) { toast('Import selhal: ' + e.message); }
      break;
    }
    case 'copy-slot': {
      const txt = slotText(el.dataset.date);
      try { await navigator.clipboard.writeText(txt); toast('Zkopírováno: ' + txt); } catch { toast(txt); }
      break;
    }
    case 'ics': {
      const st = S().settings;
      saveIcs(bookingIcs({ ahead: numSetting(st.bookAhead, 2, 1, 6), at: st.bookRemindAt, start: st.slotStart }), 'gym28-rezervace');
      break;
    }
    case 'copy-text':
      try { await navigator.clipboard.writeText(el.dataset.text); haptic('success'); toast('Zkopírováno'); } catch { toast('Kopírování se nepovedlo'); }
      break;
    case 'cardio':
      store.update((st) => { st.cardio = st.cardio || []; st.cardio.push({ date: iso(new Date()), min: REST_DAY.minutes }); });
      toast('Chůze zapsána · +30 XP'); render(); break;
    case 'del-session':
      if (confirm('Opravdu smazat tento trénink?')) { store.update((st) => { st.sessions = st.sessions.filter((s) => s.id !== el.dataset.id); }); render(); }
      break;
    case 'sp-login': {
      const cid = S().settings.spotifyClientId.trim();
      if (!cid) { toast('Nejdřív vlož Client ID v Nastavení'); break; }
      spotify.login(cid); break;
    }
    case 'sp-disconnect': spotify.disconnect(); render(); break;
    case 'sp-playlist': {
      const n = +el.dataset.n;
      const all = S().sessions.flatMap((s) => s.tracks || []);
      const counts = {}; all.forEach((t) => { counts[t.uri] = (counts[t.uri] || 0) + 1; });
      let uris = Object.keys(counts).filter(Boolean).sort((x, y) => counts[y] - counts[x]);
      if (n) uris = uris.slice(0, n);
      el.disabled = true; el.textContent = 'Vytvářím…';
      try {
        const name = `Gym · ${S().profile.goal || 'BeConsistent'} · ${new Date().toLocaleDateString('cs-CZ')}`;
        const pl = await spotify.createPlaylist(S().settings.spotifyClientId, name, 'Skladby z mých tréninků v GYM28 (BeConsistent)', uris);
        toast('Playlist vytvořen');
        if (pl.external_urls?.spotify) window.open(pl.external_urls.spotify, '_blank');
      } catch (e) { toast('Chyba: ' + e.message); }
      render(); break;
    }
    case 'sync-now': await store.pull(); render(); toast(store.getSyncStatus().msg); break;
    case 'sync-pull': if (confirm('Přepsat data v telefonu daty z cloudu?')) { await store.pull({ force: true }); render(); toast(store.getSyncStatus().msg); } break;
    case 'export': {
      const url = URL.createObjectURL(new Blob([store.exportJson()], { type: 'application/json' }));
      const x = document.createElement('a'); x.href = url; x.download = `beconsistent-${iso(new Date())}.json`; x.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000); break;
    }
    case 'reset-season':
      if (confirm('Začít novou sezónu od týdne 1? Historie i váhy zůstanou.')) { store.update((st) => { st.profile.startDate = iso(mondayOf(new Date())); }); render(); toast('Nová sezóna začíná'); }
      break;
  }
  if (a !== undefined && route()[0] === 'workout' && !S().active) go('home');
});

// při ťuknutí do čísla v sérii rovnou označ obsah
document.addEventListener('focusin', (ev) => {
  if (ev.target.classList?.contains('num') && !ev.target.readOnly) setTimeout(() => ev.target.select(), 0);
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && ev.target.classList?.contains('num')) ev.target.blur();
});

document.addEventListener('change', async (ev) => {
  const el = ev.target;
  if (el.matches?.('[data-swap-remember]')) { swapRemember = el.checked; return; }
  if (el.id === 'bk-start' && isTime(el.value)) {
    // posunutý začátek posune i konec (délka zůstane)
    const endEl = document.getElementById('bk-end');
    if (endEl) endEl.value = fromMin(toMin(el.value) + slotLen());
    return;
  }
  if (el.id === 'bk-end' || el.id === 'bk-code' || el.id === 'paste-data') return;
  if (el.dataset.action === 'import' && el.files?.[0]) {
    try {
      if (importData(JSON.parse(await el.files[0].text()))) { toast('Import hotový'); render(); }
    } catch (e) { toast('Import selhal: ' + e.message); }
    return;
  }
  const f = el.dataset.field;
  if (!f) return;
  if (f === 'set-kg' || f === 'set-reps') {
    const i = +el.dataset.i;
    const v = parseNum(el.value);
    if (!Number.isFinite(v) || v < 0) { render(); return; }
    store.update((st) => {
      const E = st.active.exercises[st.active.exIdx];
      if (f === 'set-kg') {
        const kg = Math.round(v * 100) / 100;
        const ex = EXERCISES[E.id];
        E.sets.forEach((s, j) => { if (j === i || (j > i && !s.done)) { s.kg = kg; if (hasKg(ex)) s.reps = adjReps(E, kg); } });
      } else E.sets[i].reps = Math.round(v);
    }, { sync: false });
    render(); return;
  }
  if (f === 'code') {
    store.update((st) => { const b = st.bookings[el.dataset.date] || {}; b.code = el.value.trim(); if (b.code) b.booked = true; st.bookings[el.dataset.date] = b; });
    return;
  }
  const [grp, key] = f.split('.');
  let v = el.type === 'checkbox' ? el.checked : el.value;
  if (grp === 'profile' && ['weight', 'height', 'age'].includes(key)) v = parseNum(v) || null;
  if (grp === 'settings' && key.startsWith('eq')) { v = parseNum(v); if (!Number.isFinite(v) || v <= 0) { render(); return; } }
  if (typeof v === 'string') v = v.trim();
  store.update((st) => { st[grp][key] = v; });
  if (grp === 'settings' && key.startsWith('eq')) reSnapActive();
  if (grp === 'settings' && (key.startsWith('supabase') || key === 'syncId')) { await store.pull(); }
  render();
});

document.addEventListener('submit', (ev) => {
  const form = ev.target;
  if (form.dataset.form === 'extra-slot') {
    ev.preventDefault();
    const ds = new FormData(form).get('date');
    if (isDate(ds) && ds >= iso(new Date())) openBookingSheet(ds); else toast('Vyber datum');
    return;
  }
  if (form.dataset.form !== 'body') return;
  ev.preventDefault();
  const fd = new FormData(form);
  const kg = parseNum(fd.get('kg'));
  const waist = parseNum(fd.get('waist') || '') || null;
  if (!kg || kg < 30 || kg > 200) { toast('Zadej váhu v kg'); return; }
  store.update((st) => {
    const today = iso(new Date());
    st.bodyLog = st.bodyLog.filter((b) => b.date !== today);
    st.bodyLog.push({ date: today, kg, waist });
  });
  toast('Zapsáno');
  render();
});

window.addEventListener('hashchange', render);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    if (route()[0] === 'workout') { keepAwake(true); tick(); }
    store.pull().then((changed) => { if (changed && route()[0] !== 'workout') render(); });
  }
});
window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);

// ---------- akční menu (dlouhý stisk) ----------
const $menu = document.getElementById('menu');
let menuItems = [];
function openMenu(title, items) {
  menuItems = items;
  $menu.innerHTML = `<div class="backdrop" data-action="menu-close"></div>
  <div class="sheet menu" role="menu" aria-label="${esc(title)}">
    <div class="grabber"></div>
    <div class="sheet-hd"><p class="muted small">${esc(title)}</p></div>
    <div class="group">${items.map((it, k) => `<button class="item row gap ${it.danger ? 'danger' : ''}" data-action="menu-item" data-k="${k}" role="menuitem">${it.icon ? icon(it.icon) : ''}<span class="grow">${esc(it.label)}</span></button>`).join('')}</div>
    <button class="btn block" data-action="menu-close">Zrušit</button>
  </div>`;
}
function closeMenu() { $menu.innerHTML = ''; menuItems = []; }

// ± krok – sdílené pro ťuknutí i podržení (při podržení bez překreslení celé stránky)
function stepValue(el) {
  const e = activeEx();
  if (!e) return;
  const ex = EXERCISES[e.id];
  const i = +el.dataset.i, d = +el.dataset.d;
  store.update((st) => {
    const E = st.active.exercises[st.active.exIdx];
    if (el.dataset.action === 'kg') {
      // po vahách, které v gymu jsou; opakování se dorovnají na stejnou náročnost
      const nv = kgStep(ex, E.sets[i].kg, d);
      E.sets.forEach((s, j) => { if (j === i || (j > i && !s.done)) { s.kg = nv; s.reps = adjReps(E, nv); } });
    } else {
      const s = E.sets[i];
      s.reps = Math.max(0, s.reps + d * (isTimeEx(ex) ? 5 : 1));
    }
  }, { sync: false });
  const E = activeEx();
  E.sets.forEach((s, j) => {
    const k = document.querySelector(`input[data-field="set-kg"][data-i="${j}"]`);
    const r = document.querySelector(`input[data-field="set-reps"][data-i="${j}"]`);
    if (k) k.value = fmtKg(s.kg);
    if (r) r.value = s.reps;
  });
}

function reorderExercises(from, to) {
  store.update((st) => {
    const A = st.active;
    const cur = A.exercises[A.exIdx];
    const [m] = A.exercises.splice(from, 1);
    A.exercises.splice(to, 0, m);
    A.exercises.forEach((e) => { e.ss = null; });
    A.exercises.forEach((e, i) => {
      const nx = A.exercises[i + 1];
      if (e.ssg != null && nx && nx.ssg === e.ssg) { e.ss = 'first'; nx.ss = 'second'; }
    });
    A.exIdx = A.exercises.indexOf(cur);
  }, { sync: false });
  render();
}

function onLongPress(el) {
  const kind = el.dataset.long;
  if (kind === 'set') {
    const i = +el.dataset.i;
    const E = activeEx();
    if (!E) return;
    const s = E.sets[i];
    const items = [];
    if (s.done) items.push({ label: 'Označit jako nehotovou', icon: 'undo', run: () => { store.update((st) => { st.active.exercises[st.active.exIdx].sets[i].done = false; }, { sync: false }); render(); } });
    items.push({ label: 'Duplikovat sérii', icon: 'dup', run: () => { store.update((st) => { const X = st.active.exercises[st.active.exIdx]; X.sets.splice(i + 1, 0, { kg: s.kg, reps: s.reps, done: false }); }, { sync: false }); render(); } });
    if (EXERCISES[E.id].unit !== 'bw' && !isTimeEx(EXERCISES[E.id])) items.push({ label: 'Použít tuto váhu pro další série', icon: 'chev', run: () => { store.update((st) => { const X = st.active.exercises[st.active.exIdx]; X.sets.forEach((x, j) => { if (j > i && !x.done) { x.kg = s.kg; x.reps = adjReps(X, s.kg); } }); }, { sync: false }); render(); } });
    if (E.sets.length > 1) items.push({ label: 'Smazat sérii', icon: 'trash', danger: true, run: () => { store.update((st) => { st.active.exercises[st.active.exIdx].sets.splice(i, 1); }, { sync: false }); render(); } });
    openMenu(`Série ${i + 1} · ${EXERCISES[E.id].name}`, items);
  } else if (kind === 'session') {
    const id = el.dataset.id;
    const s = S().sessions.find((x) => x.id === id);
    if (!s) return;
    openMenu(`${fmtDate(parseISO(s.date))} · Den ${s.dayKey}`, [
      { label: 'Zobrazit souhrn', icon: 'chart', run: () => go('summary/' + id) },
      { label: 'Smazat záznam', icon: 'trash', danger: true, run: () => { if (confirm('Opravdu smazat tento trénink?')) { store.update((st) => { st.sessions = st.sessions.filter((x) => x.id !== id); }); render(); } } },
    ]);
  } else if (kind === 'slot') {
    const d = el.dataset.date;
    const b = S().bookings[d];
    openMenu(slotText(d), [
      { label: 'Čas, kód a připomínky', icon: 'cal', run: () => openBookingSheet(d) },
      ...(b?.booked ? [{ label: 'Znovu přidat do kalendáře', icon: 'cal', run: () => { if (slotTimes(d).start) saveIcs(slotIcsFor(d), `gym28-${d}`); else openBookingSheet(d); } }] : []),
      { label: 'Otevřít rezervace GYM28', icon: 'ext', run: () => { navigator.clipboard?.writeText(slotText(d)).catch(() => {}); window.open(S().settings.gymUrl, '_blank', 'noopener'); } },
      { label: 'Kopírovat termín', icon: 'copy', run: async () => { try { await navigator.clipboard.writeText(slotText(d)); toast('Zkopírováno'); } catch { toast(slotText(d)); } } },
      ...(b?.booked ? [{ label: 'Nemám rezervaci', icon: 'x', danger: true, run: () => { store.update((st) => { const x = st.bookings[d] || {}; x.booked = false; delete x.start; delete x.end; st.bookings[d] = x; }); render(); } }] : []),
    ]);
  }
}

function onSwipe(dir, el) {
  const kind = el.dataset.swipe;
  const delta = dir === 'left' ? 1 : -1;
  if (kind === 'ex') {
    const a = S().active;
    const to = a.exIdx + delta;
    if (to < 0) return;
    if (to >= a.exercises.length) { store.update((st) => { st.active.step = 'cooldown'; st.active.rest = null; }, { sync: false }); render(); return; }
    store.update((st) => { st.active.exIdx = to; st.active.rest = null; }, { sync: false });
    render(); scrollTop();
  } else if (kind === 'day') {
    const cur = DAY_ORDER.indexOf(previewDay || nextDayKey());
    previewDay = DAY_ORDER[(cur + delta + DAY_ORDER.length) % DAY_ORDER.length];
    render();
  } else if (kind === 'plan' || kind === 'progress') {
    const tabs = kind === 'plan' ? [...DAY_ORDER, 'book'] : ['overview', 'history', 'music'];
    const i = tabs.indexOf(el.dataset.tab);
    const to = tabs[i + delta];
    if (to) { history.replaceState(null, '', `#/${kind}/${to}`); render(); }
  }
}

function canSwipe(dir, el) {
  const kind = el.dataset.swipe;
  const delta = dir === 'left' ? 1 : -1;
  if (kind === 'ex') {
    const a = S().active;
    return !!a && a.exIdx + delta >= 0 && a.exIdx + delta <= a.exercises.length;
  }
  if (kind === 'day') return true;
  const tabs = kind === 'plan' ? [...DAY_ORDER, 'book'] : ['overview', 'history', 'music'];
  const i = tabs.indexOf(el.dataset.tab);
  return i + delta >= 0 && i + delta < tabs.length;
}

function initGestures() {
  initHoldRepeat((el) => stepValue(el), () => render());
  initLongPress(onLongPress);
  initSwipe(onSwipe, canSwipe);
  initEdgeBack(
    () => ['settings', 'summary', 'workout'].includes(route()[0]),
    () => go('home'),
  );
  initSheetDrag((sheet) => {
    if (sheet.closest('#menu')) closeMenu();
    else { sheetOpen = false; render(); }
  });
  initReorder((from, to, list) => { if (list.dataset.reorderList === 'ex') reorderExercises(from, to); });
  initTabScrub('#nav', (tab) => {
    const cur = route()[0];
    if (!tab || tab === cur) { placeNavPill(cur); return; }
    go(tab);
  });
}

// ---------- výška appky ----------
// Appka z plochy vždy zabírá celý displej, jen iOS o tom občas lže
// (hlásí o status bar kratší viewport, a ne pokaždé stejně). Proto: v režimu
// z plochy = výška displeje, jinak = výška okna. Lišta, tlačítka a sheety
// jsou ukotvené k appce samotné, ne k (nespolehlivému) okraji okna.
const viewportInfo = { h: 0, inner: 0, screen: 0, standalone: false };
function fixViewport() {
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
  const portrait = window.innerHeight >= window.innerWidth;
  const sh = portrait ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
  const h = standalone ? Math.max(sh, window.innerHeight) : window.innerHeight;
  document.documentElement.style.setProperty('--app-h', h + 'px');
  Object.assign(viewportInfo, { h, inner: window.innerHeight, screen: sh, standalone });
}
window.addEventListener('resize', () => requestAnimationFrame(fixViewport));
window.addEventListener('orientationchange', () => setTimeout(fixViewport, 300));
window.addEventListener('pageshow', () => requestAnimationFrame(fixViewport));
fixViewport();

// root dokument musí zůstat na 0 – jinak iOS posune celou appku pod status bar
const pinRoot = () => { if (window.scrollY !== 0 || window.scrollX !== 0) window.scrollTo(0, 0); };
window.addEventListener('scroll', () => {
  if (document.activeElement?.matches?.('input, textarea')) return; // klávesnice smí stránku posunout
  pinRoot();
}, { passive: true });
document.addEventListener('focusout', () => setTimeout(pinRoot, 60));
window.visualViewport?.addEventListener('resize', () => setTimeout(pinRoot, 60));

// ---------- aktualizace ----------
// Když Netlify nasadí novou verzi, nový service worker převezme stránku
// a appka se sama obnoví (během tréninku až po jeho skončení).
let pendingReload = false;
function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || pendingReload) return;
    pendingReload = true;
    if (route()[0] !== 'workout') location.reload();
  });
  navigator.serviceWorker.register('./sw.js').then((reg) => {
    reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
  }).catch(() => {});
}
window.addEventListener('hashchange', () => {
  if (pendingReload && route()[0] !== 'workout') location.reload();
});

// ---------- boot ----------
(async function boot() {
  applyTheme();
  const cid = S().settings.spotifyClientId;
  if (cid) {
    try {
      const r = await spotify.handleCallback(cid);
      if (r?.ok) { toast('Spotify připojeno'); location.hash = '#/progress/music'; }
      if (r?.error) toast('Spotify: ' + r.error);
    } catch (e) { toast('Spotify: ' + e.message); }
  }
  render();
  store.pull().then((changed) => { if (changed && route()[0] !== 'workout') { applyTheme(); render(); } });
  initGestures();
  registerSW();
})();
