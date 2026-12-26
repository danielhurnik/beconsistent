// Ukládání: vždy lokálně (localStorage, funguje offline) + volitelná
// synchronizace do Supabase (free tier) jako jeden JSON řádek.

const KEY = 'bc_state_v1';

const DEFAULT_STATE = () => ({
  v: 1,
  updatedAt: 0,
  profile: {
    name: '',
    // osobní údaje nepatří do kódu (repo je veřejné) – vyplníš je v Nastavení
    weight: null,
    height: null,
    age: null,
    goal: 'Sezóna 1: Comeback',
    startDate: null, // ISO datum pondělí, kdy začala sezóna
  },
  settings: {
    plan: 'gym', // gym | dylan (viz PLANS v program.js)
    gymUrl: 'https://gym28.cz/',
    slotStart: '', // obvyklý čas tréninku – vyplníš v Nastavení
    slotEnd: '',
    sound: true,
    theme: 'auto', // auto | dark | light
    accent: 'mono', // mono | blue | mint | violet | rose
    spotifyClientId: '',
    supabaseUrl: '',
    supabaseKey: '',
    syncId: '',
    // vybavení posilovny – appka nabízí jen váhy, které tam opravdu jsou
    eqDbLight: 1, // jednoručky do 10 kg po … kg
    eqDbHeavy: 2, // jednoručky nad 10 kg po … kg
    eqDbMax: 40, // nejtěžší jednoručka
    eqBar: 20, // osa bez kotoučů
    eqEz: 10, // EZ osa bez kotoučů
    eqPlate: 1.25, // nejmenší kotouč (osa jde nahoru po 2× tolik)
    eqMachine: 2.5, // stroje a kladky po … kg
    // připomínky do kalendáře
    remindMorning: '07:00', // ráno v den tréninku ('' = vypnuto)
    remindBefore: 60, // minut před tréninkem (0 = vypnuto)
    bookAhead: 2, // připomenout rezervaci … dní před tréninkem
    bookRemindAt: '20:00', // v kolik
  },
  weights: {}, // exId -> { kg, reps, fails }
  swaps: {}, // exId z plánu -> exId náhrady (když něco v gymu chybí) – Dylanův režim
  swapsGym: {}, // totéž pro plán Můj gym
  sessions: [],
  bodyLog: [],
  cardio: [], // { date, min } – LISS ve volné dny
  bookings: {}, // 'YYYY-MM-DD' -> { booked, start, end, code, used }
  active: null, // rozpracovaný trénink
});

let state = load();
const listeners = new Set();
let pushTimer = null;
let syncStatus = { ok: null, msg: 'Jen lokálně' };

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return merge(DEFAULT_STATE(), JSON.parse(raw));
  } catch (e) { /* ignore */ }
  return DEFAULT_STATE();
}

function merge(base, data) {
  const out = { ...base, ...data };
  out.profile = { ...base.profile, ...(data.profile || {}) };
  out.settings = { ...base.settings, ...(data.settings || {}) };
  return out;
}

export function get() { return state; }

export function update(fn, { sync = true } = {}) {
  fn(state);
  state.updatedAt = Date.now();
  persist();
  listeners.forEach((l) => l(state));
  if (sync) schedulePush();
}

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn(e); }
}

export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function replaceAll(data) {
  state = merge(DEFAULT_STATE(), data);
  // nastavení synchronizace nechej z aktuálního zařízení
  persist();
  listeners.forEach((l) => l(state));
}

export function getSyncStatus() { return syncStatus; }

// ---------- Supabase ----------
function sbConfigured() {
  const s = state.settings;
  return s.supabaseUrl && s.supabaseKey && s.syncId;
}

function sbHeaders() {
  const k = state.settings.supabaseKey;
  return {
    apikey: k,
    Authorization: `Bearer ${k}`,
    'Content-Type': 'application/json',
  };
}

function sbBase() { return state.settings.supabaseUrl.replace(/\/+$/, ''); }

function syncPayload() {
  // Přihlašovací údaje k sync se neposílají (každé zařízení si je nastaví samo).
  const copy = JSON.parse(JSON.stringify(state));
  copy.settings.supabaseKey = '';
  return copy;
}

function schedulePush() {
  if (!sbConfigured()) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(push, 1500);
}

export async function push() {
  if (!sbConfigured() || !navigator.onLine) return;
  try {
    const res = await fetch(`${sbBase()}/rest/v1/gym_state?on_conflict=id`, {
      method: 'POST',
      headers: { ...sbHeaders(), Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ id: state.settings.syncId, data: syncPayload(), updated_at: new Date(state.updatedAt).toISOString() }),
    });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    syncStatus = { ok: true, msg: `Uloženo do cloudu ${new Date().toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' })}` };
  } catch (e) {
    syncStatus = { ok: false, msg: 'Sync selhal: ' + e.message.slice(0, 120) };
  }
  listeners.forEach((l) => l(state));
}

// Stáhne data z cloudu; pokud jsou novější, přepíše lokální.
export async function pull({ force = false } = {}) {
  if (!sbConfigured() || !navigator.onLine) return false;
  try {
    const res = await fetch(`${sbBase()}/rest/v1/gym_state?id=eq.${encodeURIComponent(state.settings.syncId)}&select=data`, {
      headers: sbHeaders(),
    });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    const rows = await res.json();
    if (!rows.length) { await push(); return false; }
    const remote = rows[0].data;
    if (force || (remote.updatedAt || 0) > (state.updatedAt || 0)) {
      const keep = { supabaseUrl: state.settings.supabaseUrl, supabaseKey: state.settings.supabaseKey, syncId: state.settings.syncId };
      const localActive = state.active;
      state = merge(DEFAULT_STATE(), remote);
      Object.assign(state.settings, keep);
      if (localActive && !state.active) state.active = localActive;
      persist();
      syncStatus = { ok: true, msg: 'Načteno z cloudu' };
      listeners.forEach((l) => l(state));
      return true;
    }
    syncStatus = { ok: true, msg: 'Synchronizováno' };
    if ((remote.updatedAt || 0) < (state.updatedAt || 0)) await push();
    return false;
  } catch (e) {
    syncStatus = { ok: false, msg: 'Sync selhal: ' + e.message.slice(0, 120) };
    listeners.forEach((l) => l(state));
    return false;
  }
}

export function exportJson() {
  const copy = JSON.parse(JSON.stringify(state));
  copy.settings.supabaseKey = '';
  return JSON.stringify(copy, null, 2);
}
