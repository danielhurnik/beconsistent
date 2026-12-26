// Kalendářové soubory (.ics) s připomínkami. Skládají se přímo v appce,
// takže fungují na jakémkoli statickém hostingu i offline.
// Časy jsou v Europe/Prague (s VTIMEZONE, ať iPhone ví, jak s nimi naložit).

const pad = (n) => String(n).padStart(2, '0');
const WD_ICS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const WD_ACC = ['neděli', 'pondělí', 'úterý', 'středu', 'čtvrtek', 'pátek', 'sobotu']; // „na …"
const PLACE = 'GYM28, 28. října 853/256, 709 00 Ostrava-Mariánské Hory';

const VTIMEZONE = [
  'BEGIN:VTIMEZONE', 'TZID:Europe/Prague',
  'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
  'BEGIN:STANDARD', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD',
  'END:VTIMEZONE',
];

export const isTime = (t) => /^([01]?\d|2[0-3]):[0-5]\d$/.test(String(t || ''));
export const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ''));
export const toMin = (t) => (isTime(t) ? Number(t.split(':')[0]) * 60 + Number(t.split(':')[1]) : null);
export const fromMin = (m) => { const x = ((m % 1440) + 1440) % 1440; return `${pad(Math.floor(x / 60))}:${pad(x % 60)}`; };

const escText = (s) => String(s ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

// řádky max. 75 bajtů (UTF-8), pokračování začíná mezerou
function fold(line) {
  const enc = new TextEncoder();
  let out = '', cur = '', bytes = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (bytes + b > 74) { out += cur + '\r\n '; cur = ''; bytes = 1; }
    cur += ch; bytes += b;
  }
  return out + cur;
}

const dur = (min) => { const h = Math.floor(min / 60), m = min % 60; return `PT${h ? h + 'H' : ''}${m || !h ? m + 'M' : ''}`; };
const stamp = (d = new Date()) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
// datum + minuty od půlnoci (mohou přetéct do dalšího dne) → 20261109T193000
function local(dateIso, min) {
  const [y, mo, d] = dateIso.split('-').map(Number);
  const dt = new Date(y, mo - 1, d + Math.floor(min / 1440), 12);
  return `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${fromMin(min).replace(':', '')}00`;
}
const alarm = (beforeMin, text) => ['BEGIN:VALARM', `TRIGGER:${beforeMin > 0 ? '-' : ''}${dur(Math.abs(beforeMin))}`, 'ACTION:DISPLAY', `DESCRIPTION:${escText(text)}`, 'END:VALARM'];

function calendar(events) {
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BeConsistent//CZ', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...VTIMEZONE, ...events, 'END:VCALENDAR']
    .map(fold).join('\r\n') + '\r\n';
}

export function beforeLabel(min) {
  if (min < 60 || min % 60) return `${min} minut`;
  const h = min / 60;
  return h === 1 ? 'hodinu' : h < 5 ? `${h} hodiny` : `${h} hodin`;
}

// Jeden trénink s rezervací: událost + připomínka ráno v den tréninku + X minut předem.
export function slotIcs({ date, start, end, code = '', morning = '07:00', before = 60, url = '' }) {
  if (!isDate(date) || !isTime(start)) throw new Error('neplatný termín');
  const s = toMin(start);
  let e = isTime(end) ? toMin(end) : s + 90;
  if (e <= s) e += 1440;
  const c = String(code || '').trim().slice(0, 24);
  const alarms = [];
  const m = toMin(morning);
  if (m != null && s - m >= 90) alarms.push(...alarm(s - m, `Dnes v ${start} trénink v GYM28. Vezmi si věci s sebou.`));
  const b = Math.max(0, Math.min(600, Math.round(Number(before) || 0)));
  if (b > 0) alarms.push(...alarm(b, `Za ${beforeLabel(b)} trénink v GYM28${c ? ` · kód ke dveřím ${c}` : ''}.`));
  return calendar([
    'BEGIN:VEVENT',
    `UID:beconsistent-gym28-${date}@beconsistent`,
    `DTSTAMP:${stamp()}`,
    `SEQUENCE:${Math.floor(Date.now() / 60000) % 2147483647}`,
    `DTSTART;TZID=Europe/Prague:${local(date, s)}`,
    `DTEND;TZID=Europe/Prague:${local(date, e)}`,
    `SUMMARY:${escText(`Trénink · GYM28${c ? ` · kód ${c}` : ''}`)}`,
    `LOCATION:${escText(PLACE)}`,
    `DESCRIPTION:${escText(`Rezervace ${start}–${fromMin(e)}.${c ? ` Kód ke dveřím: ${c}.` : ''}${url ? ` Rezervace: ${url}` : ''}`)}`,
    ...alarms,
    'END:VEVENT',
  ]);
}

// Opakované připomínky „zarezervuj si" – X dní před každým tréninkovým dnem.
export function bookingIcs({ ahead = 2, at = '20:00', days = [1, 3, 5], start = '', today = new Date() }) {
  const a = Math.max(1, Math.min(6, Math.round(Number(ahead) || 2)));
  const t = isTime(at) ? toMin(at) : 20 * 60;
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
  const events = days.flatMap((w) => {
    const rw = (((w - a) % 7) + 7) % 7;
    const first = new Date(base);
    first.setDate(first.getDate() + ((rw - first.getDay() + 7) % 7));
    const ds = `${first.getFullYear()}-${pad(first.getMonth() + 1)}-${pad(first.getDate())}`;
    return [
      'BEGIN:VEVENT',
      `UID:beconsistent-book-${w}@beconsistent`,
      `DTSTAMP:${stamp()}`,
      `DTSTART;TZID=Europe/Prague:${local(ds, t)}`,
      `DTEND;TZID=Europe/Prague:${local(ds, t + 10)}`,
      `RRULE:FREQ=WEEKLY;BYDAY=${WD_ICS[rw]}`,
      `SUMMARY:${escText(`Zarezervuj GYM28 na ${WD_ACC[w]}`)}`,
      `DESCRIPTION:${escText(`Lidi rezervují dopředu – zarezervuj si ${WD_ACC[w]}${isTime(start) ? ` (obvykle ${start})` : ''}, ať máš svůj čas. Pak ho odškrtni v appce.`)}`,
      ...alarm(0, `Zarezervuj si GYM28 na ${WD_ACC[w]} – lidi rezervují dopředu.`),
      'END:VEVENT',
    ];
  });
  return calendar(events);
}
