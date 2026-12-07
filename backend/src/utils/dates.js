// Päivämäärä- ja aikafunktiot
export const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

export const hhmm = (t) => (t ? String(t).slice(0, 5) : t); // "17:30:00" -> "17:30"

// Tietokannan UTC-aika "2026-10-29 14:15:00" -> "2026-10-29T14:15:00Z"
export const toIso = (s) => (typeof s === 'string' ? `${s.replace(' ', 'T')}Z` : s);

// ISO-aika -> "2026-10-29 14:15:00" (UTC) tietokantaa varten
export const toMysqlDt = (iso) => new Date(iso).toISOString().slice(0, 19).replace('T', ' ');

export function isValidDate(str) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const d = new Date(`${str}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === str;
}

export const weekdayOf = (dateStr) => WEEKDAYS[new Date(`${dateStr}T00:00:00Z`).getUTCDay()];

function addDays(dateStr, n) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// Nykyhetki Suomen ajassa (keskukset ovat Helsingissä)
export function helsinkiNow() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Helsinki',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  const date = `${p.year}-${p.month}-${p.day}`;
  return {date, time: `${p.hour === '24' ? '00' : p.hour}:${p.minute}`, weekday: weekdayOf(date)};
}

// Viikkotunnin seuraava päivämäärä. Tämä päivä kelpaa, jos tunti ei ole vielä alkanut.
export function nextDate(weekday, now, startTime) {
  let diff = (WEEKDAYS.indexOf(weekday) - WEEKDAYS.indexOf(now.weekday) + 7) % 7;
  if (diff === 0 && startTime < now.time) diff = 7;
  return addDays(now.date, diff);
}
